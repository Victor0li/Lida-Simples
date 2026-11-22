import { requisitar } from './api.js'

interface FormularioProdutoElements extends HTMLFormControlsCollection {
  nome: HTMLInputElement
  carenciaDias: HTMLInputElement
}

const formulario = document.querySelector<HTMLFormElement>('#formulario-produto')!
const campos = formulario.elements as FormularioProdutoElements
const botaoSalvar = document.querySelector<HTMLButtonElement>('#botao-salvar')!
const mensagem = document.querySelector<HTMLElement>('#mensagem')!

formulario.addEventListener('submit', async (evento) => {
  evento.preventDefault()
  mensagem.textContent = ''
  mensagem.classList.remove('sucesso')
  if (!formulario.checkValidity()) {
    mensagem.textContent = 'Preencha todos os campos obrigatórios.'
    return
  }
  botaoSalvar.disabled = true
  botaoSalvar.textContent = 'Salvando...'
  try {
    await requisitar('/api/produtos-sanitarios', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        nome: campos.nome.value,
        carenciaDias: Number(campos.carenciaDias.value),
      }),
    })
    location.assign('/pages/medicamento.html')
  } catch (erro) {
    mensagem.textContent = erro instanceof Error ? erro.message : String(erro)
    botaoSalvar.disabled = false
    botaoSalvar.textContent = 'Salvar produto'
  }
})
