import { requisitar } from './api.js'
import type { AlimentoDTO, AnimalDTO, PropriedadeDTO } from './api.js'

interface FormularioConsumoElements extends HTMLFormControlsCollection {
  animalId: HTMLSelectElement
  alimentoId: HTMLSelectElement
  data: HTMLInputElement
  quantidade: HTMLInputElement
}

const listaEstoque = document.querySelector<HTMLElement>('#lista-estoque')!
const formulario = document.querySelector<HTMLFormElement>('#formulario-consumo')!
const campos = formulario.elements as FormularioConsumoElements
const botaoSalvar = document.querySelector<HTMLButtonElement>('#botao-salvar')!
const mensagem = document.querySelector<HTMLElement>('#mensagem')!
const avisoSemPropriedade = document.querySelector<HTMLElement>('#aviso-sem-propriedade')!
let semPropriedade = false

function dataLocalAtual(): string {
  const agora = new Date()
  const deslocamento = agora.getTimezoneOffset() * 60_000
  return new Date(agora.getTime() - deslocamento).toISOString().slice(0, 10)
}

function formatarQuantidade(valor: number): string {
  return Number(valor).toLocaleString('pt-BR', { maximumFractionDigits: 3 })
}

function renderizarEstoque(alimentos: AlimentoDTO[]): void {
  if (alimentos.length === 0) {
    listaEstoque.innerHTML = '<div class="item-estoque"><small>Nenhum alimento cadastrado no estoque.</small></div>'
  } else {
    listaEstoque.innerHTML = alimentos
      .map(
        (item) => `<div class="item-estoque">
          <div class="item-estoque__info">
            <span class="item-estoque__icone"><img src="/assets/icons/alimentacao.svg" alt="" width="18" height="18"></span>
            <div><strong>${item.nome}</strong><small>Disponível: ${formatarQuantidade(item.quantidadeDisponivel)} ${item.unidade.toLowerCase()}</small></div>
          </div>
          <a class="botao-editar-icone" href="/pages/cadastrar-alimento.html?id=${item.id}" aria-label="Editar ${item.nome}">✎</a>
        </div>`,
      )
      .join('')
  }

  campos.alimentoId.innerHTML = '<option value="">Selecione o alimento</option>'
  for (const item of alimentos) {
    campos.alimentoId.add(new Option(`${item.nome} (${formatarQuantidade(item.quantidadeDisponivel)} ${item.unidade.toLowerCase()})`, String(item.id)))
  }
  campos.alimentoId.disabled = alimentos.length === 0
}

async function carregarDados(): Promise<void> {
  try {
    const [animaisRetornados, alimentos, propriedades] = await Promise.all([
      requisitar<AnimalDTO[]>('/api/animais'),
      requisitar<AlimentoDTO[]>('/api/alimentos'),
      requisitar<PropriedadeDTO[]>('/api/propriedades'),
    ])
    semPropriedade = propriedades.length === 0
    avisoSemPropriedade.hidden = !semPropriedade
    const animais = animaisRetornados.filter((a) => a.status === 'ATIVO')
    campos.animalId.innerHTML = '<option value="">Selecione o animal</option>'
    for (const animal of animais) {
      campos.animalId.add(new Option(animal.identificacao, String(animal.id)))
    }
    campos.animalId.disabled = animais.length === 0
    renderizarEstoque(alimentos)
  } catch (erro) {
    mensagem.textContent = erro instanceof Error ? erro.message : String(erro)
  }
}

formulario.addEventListener('submit', async (evento) => {
  evento.preventDefault()
  mensagem.textContent = ''
  mensagem.classList.remove('sucesso')
  if (semPropriedade) {
    mensagem.textContent = 'Cadastre uma propriedade antes de registrar consumo.'
    avisoSemPropriedade.scrollIntoView({ behavior: 'smooth', block: 'center' })
    return
  }
  if (!formulario.checkValidity()) {
    mensagem.textContent = 'Preencha todos os campos obrigatórios.'
    return
  }
  botaoSalvar.disabled = true
  botaoSalvar.textContent = 'Registrando...'
  try {
    await requisitar('/api/registros-alimentares', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        animalId: Number(campos.animalId.value),
        alimentoId: Number(campos.alimentoId.value),
        data: campos.data.value,
        quantidade: Number(campos.quantidade.value),
      }),
    })
    campos.quantidade.value = ''
    mensagem.classList.add('sucesso')
    mensagem.textContent = 'Consumo registrado com sucesso.'
    await carregarDados()
  } catch (erro) {
    mensagem.textContent = erro instanceof Error ? erro.message : String(erro)
  } finally {
    botaoSalvar.disabled = false
    botaoSalvar.textContent = 'Registrar consumo'
  }
})

campos.data.value = dataLocalAtual()
carregarDados()
