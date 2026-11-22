import { requisitar } from './api.js'
import type { AnimalDTO } from './api.js'

interface FormularioReproducaoElements extends HTMLFormControlsCollection {
  animalId: HTMLSelectElement
  ocorrencia: HTMLSelectElement
  data: HTMLInputElement
  descricao: HTMLTextAreaElement
}

const formulario = document.querySelector<HTMLFormElement>('#formulario-reproducao')!
const campos = formulario.elements as FormularioReproducaoElements
const botaoSalvar = document.querySelector<HTMLButtonElement>('#botao-salvar')!
const mensagem = document.querySelector<HTMLElement>('#mensagem')!

function dataLocalAtual(): string {
  const agora = new Date()
  const deslocamento = agora.getTimezoneOffset() * 60_000
  return new Date(agora.getTime() - deslocamento).toISOString().slice(0, 10)
}

async function iniciar(): Promise<void> {
  campos.data.value = dataLocalAtual()
  try {
    const animais = (await requisitar<AnimalDTO[]>('/api/animais')).filter((a) => a.status === 'ATIVO')
    campos.animalId.innerHTML = '<option value="">Selecione o animal</option>'
    for (const animal of animais) {
      campos.animalId.add(new Option(animal.identificacao, String(animal.id)))
    }
    campos.animalId.disabled = animais.length === 0
  } catch (erro) {
    mensagem.textContent = erro instanceof Error ? erro.message : String(erro)
  }
}

formulario.addEventListener('submit', async (evento) => {
  evento.preventDefault()
  mensagem.textContent = ''
  mensagem.classList.remove('sucesso')
  if (!formulario.checkValidity()) {
    mensagem.textContent = 'Preencha todos os campos obrigatórios.'
    return
  }
  botaoSalvar.disabled = true
  botaoSalvar.textContent = 'Registrando...'
  const observacao = campos.descricao.value.trim()
  const descricaoCompleta = observacao
    ? `${campos.ocorrencia.value}: ${observacao}`
    : campos.ocorrencia.value

  try {
    await requisitar('/api/manejos', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        animalId: Number(campos.animalId.value),
        tipo: 'REPRODUTIVO',
        data: campos.data.value,
        descricao: descricaoCompleta,
      }),
    })
    mensagem.classList.add('sucesso')
    mensagem.textContent = 'Ocorrência reprodutiva registrada com sucesso.'
    campos.descricao.value = ''
  } catch (erro) {
    mensagem.textContent = erro instanceof Error ? erro.message : String(erro)
  } finally {
    botaoSalvar.disabled = false
    botaoSalvar.textContent = 'Registrar ocorrência'
  }
})

iniciar()
