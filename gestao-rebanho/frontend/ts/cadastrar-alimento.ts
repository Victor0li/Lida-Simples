import { requisitar } from './api.js'
import type { AlimentoDTO, PropriedadeDTO } from './api.js'

interface FormularioAlimentoElements extends HTMLFormControlsCollection {
  propriedadeId: HTMLSelectElement
  nome: HTMLInputElement
  unidade: HTMLSelectElement
  quantidadeDisponivel: HTMLInputElement
}

const formulario = document.querySelector<HTMLFormElement>('#formulario-alimento')!
const campos = formulario.elements as FormularioAlimentoElements
const campoPropriedade = document.querySelector<HTMLElement>('#campo-propriedade')!
const botaoSalvar = document.querySelector<HTMLButtonElement>('#botao-salvar')!
const mensagem = document.querySelector<HTMLElement>('#mensagem')!
const id = Number(new URLSearchParams(location.search).get('id')) || null

async function iniciar(): Promise<void> {
  try {
    const [propriedades, alimento] = await Promise.all([
      requisitar<PropriedadeDTO[]>('/api/propriedades'),
      id ? requisitar<AlimentoDTO>(`/api/alimentos/${id}`) : Promise.resolve(null),
    ])
    campos.propriedadeId.innerHTML = '<option value="">Selecione a propriedade</option>'
    for (const item of propriedades) {
      campos.propriedadeId.add(new Option(item.nome, String(item.id)))
    }
    campos.propriedadeId.disabled = propriedades.length === 0

    if (alimento) {
      document.querySelector<HTMLElement>('#titulo-formulario')!.textContent = 'Editar alimento'
      document.querySelector<HTMLElement>('#titulo-documento')!.textContent = 'Editar alimento — Lida'
      campos.propriedadeId.value = String(alimento.propriedadeId)
      campos.propriedadeId.disabled = true
      campoPropriedade.hidden = true
      campos.nome.value = alimento.nome
      campos.unidade.value = alimento.unidade
      campos.quantidadeDisponivel.value = String(alimento.quantidadeDisponivel)
    } else if (propriedades.length === 1) {
      campos.propriedadeId.value = String(propriedades[0].id)
    }
  } catch (erro) {
    mensagem.textContent = erro instanceof Error ? erro.message : String(erro)
  }
}

formulario.addEventListener('submit', async (evento) => {
  evento.preventDefault()
  mensagem.textContent = ''
  if (!formulario.checkValidity()) {
    mensagem.textContent = 'Preencha todos os campos obrigatórios.'
    return
  }
  botaoSalvar.disabled = true
  botaoSalvar.textContent = 'Salvando...'
  try {
    await requisitar(id ? `/api/alimentos/${id}` : '/api/alimentos', {
      method: id ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        propriedadeId: Number(campos.propriedadeId.value),
        nome: campos.nome.value,
        unidade: campos.unidade.value,
        quantidadeDisponivel: Number(campos.quantidadeDisponivel.value),
      }),
    })
    location.assign('/pages/alimentacao.html')
  } catch (erro) {
    mensagem.textContent = erro instanceof Error ? erro.message : String(erro)
    botaoSalvar.disabled = false
    botaoSalvar.textContent = 'Salvar alimento'
  }
})

iniciar()
