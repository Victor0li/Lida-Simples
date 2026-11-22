import { requisitar } from './api.js'
import type { AnimalDTO, PesagemDTO } from './api.js'

const formulario = document.querySelector<HTMLFormElement>('#formulario-pesagem')!
const campoAnimal = document.querySelector<HTMLSelectElement>('#animal')!
const campoData = document.querySelector<HTMLInputElement>('#data')!
const campoPeso = document.querySelector<HTMLInputElement>('#peso')!
const botaoRegistrar = document.querySelector<HTMLButtonElement>('#botao-registrar')!
const mensagemFormulario = document.querySelector<HTMLElement>('#mensagem-formulario')!
const painelHistorico = document.querySelector<HTMLElement>('#painel-historico')!
const subtituloHistorico = document.querySelector<HTMLElement>('#subtitulo-historico')!
const variacaoPeso = document.querySelector<HTMLElement>('#variacao-peso')!
const listaPesagens = document.querySelector<HTMLUListElement>('#lista-pesagens')!
const parametrosPagina = new URLSearchParams(window.location.search)

function configurarVoltar(): void {
  const animalId = parametrosPagina.get('animalId')
  const origem = parametrosPagina.get('origem')
  if (origem === 'animal' && animalId) {
    document.querySelector<HTMLAnchorElement>('#voltar-pesagem')!.href = `/pages/detalhes-animal.html?id=${animalId}`
  }
}

function dataLocalAtual(): string {
  const agora = new Date()
  const deslocamento = agora.getTimezoneOffset() * 60_000
  return new Date(agora.getTime() - deslocamento).toISOString().slice(0, 10)
}

function formatarData(data: string): string {
  const [ano, mes, dia] = data.split('-')
  return `${dia}/${mes}/${ano}`
}

function formatarPeso(peso: number | string): string {
  return Number(peso).toLocaleString('pt-BR', {
    minimumFractionDigits: 1,
    maximumFractionDigits: 2,
  })
}

function exibirMensagem(texto: string, sucesso = false): void {
  mensagemFormulario.textContent = texto
  mensagemFormulario.classList.toggle('sucesso', sucesso)
}

async function carregarAnimais(): Promise<void> {
  try {
    const animaisRetornados = await requisitar<AnimalDTO[]>('/api/animais')
    const animais = animaisRetornados.filter((animal) => !animal.status || animal.status === 'ATIVO')
    campoAnimal.innerHTML = '<option value="">Selecione o animal</option>'

    for (const animal of animais) {
      const opcao = document.createElement('option')
      opcao.value = String(animal.id)
      opcao.textContent = animal.identificacao
      campoAnimal.append(opcao)
    }

    campoAnimal.disabled = false

    const animalSelecionado = parametrosPagina.get('animalId')
    if (animalSelecionado) campoAnimal.value = animalSelecionado

    if (animais.length === 0) {
      campoAnimal.innerHTML = '<option value="">Nenhum animal ativo encontrado</option>'
      campoAnimal.disabled = true
    }
  } catch (erro) {
    campoAnimal.innerHTML = '<option value="">Falha ao carregar animais</option>'
    exibirMensagem(erro instanceof Error ? erro.message : String(erro))
  }
}

function renderizarHistorico(pesagens: PesagemDTO[]): void {
  painelHistorico.hidden = false
  listaPesagens.replaceChildren()

  if (pesagens.length === 0) {
    subtituloHistorico.textContent = 'Nenhuma pesagem registrada para este animal.'
    variacaoPeso.textContent = 'Sem dados'
    variacaoPeso.classList.remove('negativa')
    return
  }

  subtituloHistorico.textContent = `${pesagens.length} ${pesagens.length === 1 ? 'registro' : 'registros'}`
  const atual = pesagens.at(-1)!

  if (atual.variacaoKg === null) {
    variacaoPeso.textContent = 'Dados insuficientes'
    variacaoPeso.classList.remove('negativa')
  } else {
    const sinal = atual.variacaoKg > 0 ? '+' : ''
    variacaoPeso.textContent = `${sinal}${formatarPeso(atual.variacaoKg)} kg`
    variacaoPeso.classList.toggle('negativa', atual.variacaoKg < 0)
  }

  for (const pesagem of [...pesagens].reverse()) {
    const item = document.createElement('li')
    const data = document.createElement('span')
    const peso = document.createElement('strong')
    data.textContent = formatarData(pesagem.data)
    peso.textContent = `${formatarPeso(pesagem.pesoKg)} kg`
    item.append(data, peso)
    listaPesagens.append(item)
  }
}

async function carregarHistorico(): Promise<void> {
  if (!campoAnimal.value) {
    painelHistorico.hidden = true
    return
  }

  try {
    const pesagens = await requisitar<PesagemDTO[]>(`/api/animais/${campoAnimal.value}/pesagens`)
    renderizarHistorico(pesagens)
  } catch (erro) {
    painelHistorico.hidden = true
    exibirMensagem(erro instanceof Error ? erro.message : String(erro))
  }
}

formulario.addEventListener('submit', async (evento) => {
  evento.preventDefault()
  exibirMensagem('')

  for (const campo of [campoAnimal, campoData, campoPeso]) {
    campo.setAttribute('aria-invalid', String(!campo.checkValidity()))
  }

  if (!formulario.checkValidity()) {
    exibirMensagem('Preencha todos os campos obrigatórios com valores válidos.')
    return
  }

  botaoRegistrar.disabled = true
  botaoRegistrar.textContent = 'Registrando...'

  try {
    await requisitar('/api/pesagens', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        animalId: Number(campoAnimal.value),
        data: campoData.value,
        pesoKg: Number(campoPeso.value),
      }),
    })
    const animalId = campoAnimal.value
    if (parametrosPagina.get('origem') === 'animal' && parametrosPagina.get('animalId')) {
      window.location.assign(`/pages/detalhes-animal.html?id=${animalId}`)
      return
    }
    campoPeso.value = ''
    campoPeso.setAttribute('aria-invalid', 'false')
    exibirMensagem('Pesagem registrada com sucesso.', true)
    await carregarHistorico()
  } catch (erro) {
    exibirMensagem(erro instanceof Error ? erro.message : String(erro))
  } finally {
    botaoRegistrar.disabled = false
    botaoRegistrar.textContent = 'Registrar pesagem'
  }
})

campoAnimal.addEventListener('change', () => {
  campoAnimal.setAttribute('aria-invalid', 'false')
  exibirMensagem('')
  carregarHistorico()
})

campoData.value = dataLocalAtual()
configurarVoltar()
carregarAnimais()
