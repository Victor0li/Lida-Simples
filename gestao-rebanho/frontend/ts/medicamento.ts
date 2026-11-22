import { requisitar } from './api.js'
import type { AnimalDTO, ProdutoSanitarioDTO } from './api.js'

interface FormularioMedicamentoElements extends HTMLFormControlsCollection {
  animalId: HTMLSelectElement
  produtoSanitarioId: HTMLSelectElement
  data: HTMLInputElement
  descricao: HTMLTextAreaElement
}

const formulario = document.querySelector<HTMLFormElement>('#formulario-medicamento')!
const campos = formulario.elements as FormularioMedicamentoElements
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
    const [animaisRetornados, produtos] = await Promise.all([
      requisitar<AnimalDTO[]>('/api/animais'),
      requisitar<ProdutoSanitarioDTO[]>('/api/produtos-sanitarios'),
    ])
    const animais = animaisRetornados.filter((a) => a.status === 'ATIVO')
    campos.animalId.innerHTML = '<option value="">Selecione o animal</option>'
    for (const animal of animais) {
      campos.animalId.add(new Option(animal.identificacao, String(animal.id)))
    }
    campos.animalId.disabled = animais.length === 0

    campos.produtoSanitarioId.innerHTML = '<option value="">Selecione o produto sanitário</option>'
    for (const produto of produtos) {
      const label = produto.carenciaDias > 0
        ? `${produto.nome} (${produto.carenciaDias} dias)`
        : produto.nome
      campos.produtoSanitarioId.add(new Option(label, String(produto.id)))
    }
    campos.produtoSanitarioId.disabled = produtos.length === 0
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
  try {
    await requisitar('/api/manejos', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        animalId: Number(campos.animalId.value),
        produtoSanitarioId: Number(campos.produtoSanitarioId.value),
        tipo: 'SANITARIO',
        data: campos.data.value,
        descricao: campos.descricao.value || null,
      }),
    })
    mensagem.classList.add('sucesso')
    mensagem.textContent = 'Medicamento registrado e carência atualizada.'
    campos.descricao.value = ''
  } catch (erro) {
    mensagem.textContent = erro instanceof Error ? erro.message : String(erro)
  } finally {
    botaoSalvar.disabled = false
    botaoSalvar.textContent = 'Registrar medicamento'
  }
})

iniciar()
