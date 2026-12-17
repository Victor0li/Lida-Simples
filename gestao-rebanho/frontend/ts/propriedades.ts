import { requisitar, type PropriedadeDTO } from './api.js'

interface FormularioPropriedadeElements extends HTMLFormControlsCollection {
  nome: HTMLInputElement
}

const formulario = document.querySelector<HTMLFormElement>('#formulario-propriedade')!
const campos = formulario.elements as FormularioPropriedadeElements
const listaPropriedades = document.querySelector<HTMLElement>('#lista-propriedades')!
const estadoVazio = document.querySelector<HTMLElement>('#estado-propriedades-vazio')!
const contagem = document.querySelector<HTMLElement>('#contagem-propriedades')!
const botaoSalvar = document.querySelector<HTMLButtonElement>('#botao-salvar')!
const botaoCancelar = document.querySelector<HTMLButtonElement>('#botao-cancelar')!
const mensagem = document.querySelector<HTMLElement>('#mensagem')!

let propriedades: PropriedadeDTO[] = []
let idEmEdicao: number | null = null

function exibirMensagem(texto: string, sucesso = false): void {
  mensagem.textContent = texto
  mensagem.classList.toggle('sucesso', sucesso)
}

function atualizarFormulario(): void {
  const editando = idEmEdicao !== null
  botaoSalvar.textContent = editando ? 'Salvar alterações' : 'Salvar propriedade'
  botaoCancelar.hidden = !editando
}

function limparFormulario(): void {
  idEmEdicao = null
  campos.nome.value = ''
  atualizarFormulario()
}

function criarItemPropriedade(propriedade: PropriedadeDTO): HTMLElement {
  const item = document.createElement('article')
  item.className = 'item-propriedade'

  const nome = document.createElement('strong')
  nome.textContent = propriedade.nome

  const acoes = document.createElement('div')
  acoes.className = 'item-propriedade__acoes'

  const botaoEditar = document.createElement('button')
  botaoEditar.type = 'button'
  botaoEditar.className = 'botao-acao botao-acao--editar'
  botaoEditar.textContent = 'Editar'
  botaoEditar.addEventListener('click', () => iniciarEdicao(propriedade))

  const botaoExcluir = document.createElement('button')
  botaoExcluir.type = 'button'
  botaoExcluir.className = 'botao-acao botao-acao--excluir'
  botaoExcluir.textContent = 'Excluir'
  botaoExcluir.addEventListener('click', () => {
    void excluirPropriedade(propriedade, botaoExcluir)
  })

  acoes.append(botaoEditar, botaoExcluir)
  item.append(nome, acoes)
  return item
}

function renderizarPropriedades(): void {
  listaPropriedades.replaceChildren(...propriedades.map(criarItemPropriedade))
  listaPropriedades.hidden = propriedades.length === 0
  estadoVazio.hidden = propriedades.length !== 0
  contagem.textContent = `${propriedades.length} ${propriedades.length === 1 ? 'propriedade' : 'propriedades'}`
}

function iniciarEdicao(propriedade: PropriedadeDTO): void {
  idEmEdicao = propriedade.id
  campos.nome.value = propriedade.nome
  atualizarFormulario()
  exibirMensagem('')
  campos.nome.focus()
  formulario.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

async function carregarPropriedades(): Promise<void> {
  try {
    propriedades = await requisitar<PropriedadeDTO[]>('/api/propriedades')
    renderizarPropriedades()
  } catch (erro) {
    exibirMensagem(erro instanceof Error ? erro.message : String(erro))
  }
}

async function excluirPropriedade(propriedade: PropriedadeDTO, botao: HTMLButtonElement): Promise<void> {
  exibirMensagem('')
  if (!window.confirm(`Excluir a propriedade "${propriedade.nome}"?`)) return

  botao.disabled = true
  try {
    await requisitar(`/api/propriedades/${propriedade.id}`, { method: 'DELETE' })
    if (idEmEdicao === propriedade.id) limparFormulario()
    await carregarPropriedades()
    exibirMensagem('Propriedade excluída com sucesso.', true)
  } catch (erro) {
    exibirMensagem(erro instanceof Error ? erro.message : String(erro))
  } finally {
    botao.disabled = false
  }
}

formulario.addEventListener('submit', async (evento) => {
  evento.preventDefault()
  exibirMensagem('')
  if (!formulario.checkValidity()) {
    exibirMensagem('Preencha todos os campos obrigatórios.')
    return
  }

  const editando = idEmEdicao !== null
  const url = editando ? `/api/propriedades/${idEmEdicao}` : '/api/propriedades'

  botaoSalvar.disabled = true
  botaoSalvar.textContent = 'Salvando...'
  try {
    await requisitar<PropriedadeDTO>(url, {
      method: editando ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nome: campos.nome.value }),
    })
    limparFormulario()
    await carregarPropriedades()
    exibirMensagem(
      editando ? 'Propriedade atualizada com sucesso.' : 'Propriedade cadastrada com sucesso.',
      true,
    )
  } catch (erro) {
    exibirMensagem(erro instanceof Error ? erro.message : String(erro))
  } finally {
    botaoSalvar.disabled = false
    atualizarFormulario()
  }
})

botaoCancelar.addEventListener('click', () => {
  limparFormulario()
  exibirMensagem('')
  campos.nome.focus()
})

atualizarFormulario()
carregarPropriedades()
