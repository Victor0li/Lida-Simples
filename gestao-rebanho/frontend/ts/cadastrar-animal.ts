import { requisitar } from './api.js'
import type { AnimalDTO, PropriedadeDTO } from './api.js'

interface FormularioAnimalElements extends HTMLFormControlsCollection {
  identificacao: HTMLInputElement
  sexo: HTMLSelectElement
  raca: HTMLSelectElement
  racaOutra: HTMLInputElement
  status: HTMLSelectElement
}

const OPCAO_OUTRA_RACA = '__OUTRO__'

const formulario = document.querySelector<HTMLFormElement>('#formulario-animal')!
const campos = formulario.elements as FormularioAnimalElements
const propriedade = document.querySelector<HTMLSelectElement>('#propriedade')!
const campoStatus = document.querySelector<HTMLElement>('#campo-status')!
const botaoSalvar = document.querySelector<HTMLButtonElement>('#botao-salvar')!
const mensagem = document.querySelector<HTMLElement>('#mensagem-animal')!
const avisoSemPropriedade = document.querySelector<HTMLElement>('#aviso-sem-propriedade')!
const parametros = new URLSearchParams(location.search)
const animalId = Number(parametros.get('id')) || null
const propriedadeInicial = Number(parametros.get('propriedadeId')) || null
const origem = parametros.get('origem')
let semPropriedade = false

function destinoVoltar(): string {
  if (origem === 'animal' && animalId) return `/pages/detalhes-animal.html?id=${animalId}`
  return '/pages/animais.html'
}

function atualizarCampoOutraRaca(focar = false): void {
  const usandoOutra = campos.raca.value === OPCAO_OUTRA_RACA
  campos.racaOutra.hidden = !usandoOutra
  campos.racaOutra.required = usandoOutra
  if (!usandoOutra) {
    campos.racaOutra.value = ''
    return
  }
  if (focar) campos.racaOutra.focus()
}

function preencherRaca(valor: string | null): void {
  if (!valor) {
    campos.raca.value = ''
    atualizarCampoOutraRaca()
    return
  }
  const existeNoSeletor = Array.from(campos.raca.options).some(
    (opcao) => opcao.value === valor && opcao.value !== '' && opcao.value !== OPCAO_OUTRA_RACA,
  )
  if (existeNoSeletor) {
    campos.raca.value = valor
    atualizarCampoOutraRaca()
    return
  }
  campos.raca.value = OPCAO_OUTRA_RACA
  atualizarCampoOutraRaca()
  campos.racaOutra.value = valor
}

async function iniciar(): Promise<void> {
  document.querySelector<HTMLAnchorElement>('#voltar-animal')!.href = destinoVoltar()
  try {
    const [propriedades, animal] = await Promise.all([
      requisitar<PropriedadeDTO[]>('/api/propriedades'),
      animalId ? requisitar<AnimalDTO>(`/api/animais/${animalId}`) : Promise.resolve(null),
    ])
    semPropriedade = propriedades.length === 0
    avisoSemPropriedade.hidden = !semPropriedade
    propriedade.innerHTML = '<option value="">Selecione a propriedade</option>'
    for (const item of propriedades) propriedade.add(new Option(item.nome, String(item.id)))
    if (semPropriedade) {
      propriedade.innerHTML = '<option value="">Nenhuma propriedade cadastrada</option>'
    }
    propriedade.disabled = semPropriedade

    if (animal) {
      document.querySelector<HTMLElement>('#titulo-formulario')!.textContent = 'Editar animal'
      document.querySelector<HTMLElement>('#titulo-documento')!.textContent = 'Editar animal — Lida'
      campos.identificacao.value = animal.identificacao
      propriedade.value = String(animal.propriedadeId)
      campos.sexo.value = animal.sexo
      preencherRaca(animal.raca)
      campos.status.value = animal.status || 'ATIVO'
      campoStatus.hidden = false
    } else if (propriedadeInicial) {
      propriedade.value = String(propriedadeInicial)
    }
  } catch (erro) {
    mensagem.textContent = erro instanceof Error ? erro.message : String(erro)
  }
}

campos.raca.addEventListener('change', () => atualizarCampoOutraRaca(true))

formulario.addEventListener('submit', async (evento) => {
  evento.preventDefault()
  mensagem.textContent = ''
  if (semPropriedade) {
    mensagem.textContent = 'Cadastre uma propriedade antes de cadastrar um animal.'
    avisoSemPropriedade.scrollIntoView({ behavior: 'smooth', block: 'center' })
    return
  }
  if (!formulario.checkValidity()) {
    mensagem.textContent = 'Preencha todos os campos obrigatórios.'
    return
  }
  botaoSalvar.disabled = true
  botaoSalvar.textContent = 'Salvando...'
  const racaSelecionada = campos.raca.value === OPCAO_OUTRA_RACA
    ? campos.racaOutra.value.trim()
    : campos.raca.value
  const dados = {
    identificacao: campos.identificacao.value,
    propriedadeId: Number(propriedade.value),
    sexo: campos.sexo.value,
    raca: racaSelecionada || null,
    ...(animalId ? { status: campos.status.value } : {}),
  }
  try {
    const salvo = await requisitar<AnimalDTO>(animalId ? `/api/animais/${animalId}` : '/api/animais', {
      method: animalId ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(dados),
    })
    mensagem.classList.add('sucesso')
    mensagem.textContent = 'Animal salvo com sucesso.'
    location.assign(`/pages/detalhes-animal.html?id=${salvo.id}`)
  } catch (erro) {
    mensagem.textContent = erro instanceof Error ? erro.message : String(erro)
    botaoSalvar.disabled = false
    botaoSalvar.textContent = 'Salvar animal'
  }
})

iniciar()
