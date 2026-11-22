import { requisitar, type AnimalDTO, type PesagemDTO } from './api.js'

interface RegistroRecente extends PesagemDTO {
  animal: string
}

const saudacao = document.querySelector<HTMLElement>('#saudacao')!
const dataAtual = document.querySelector<HTMLTimeElement>('#data-atual')!
const estadoVazio = document.querySelector<HTMLElement>('#estado-vazio')!
const listaRegistros = document.querySelector<HTMLUListElement>('#lista-registros')!
const mensagem = document.querySelector<HTMLElement>('#mensagem-inicial')!

function configurarData(): void {
  const agora = new Date()
  const hora = agora.getHours()
  saudacao.textContent = hora < 12 ? 'Bom dia!' : hora < 18 ? 'Boa tarde!' : 'Boa noite!'
  dataAtual.append(agora.toLocaleDateString('pt-BR', {
    weekday: 'long', day: 'numeric', month: 'long',
  }))
  dataAtual.dateTime = agora.toISOString().slice(0, 10)
}

function formatarData(data: string): string {
  return new Date(`${data}T12:00:00`).toLocaleDateString('pt-BR')
}

function renderizarRegistros(registros: RegistroRecente[]): void {
  if (registros.length === 0) return

  estadoVazio.hidden = true
  listaRegistros.hidden = false
  listaRegistros.replaceChildren()

  for (const registro of registros) {
    const item = document.createElement('li')
    item.innerHTML = `<span class="registro-icone"><img src="/assets/icons/balanca.svg" alt="" width="21" height="21"></span><span><strong>Pesagem — ${registro.animal}</strong><small>${formatarData(registro.data)}</small></span><b>${Number(registro.pesoKg).toLocaleString('pt-BR')} kg</b>`
    listaRegistros.append(item)
  }
}

async function carregarRegistros(): Promise<void> {
  try {
    const animais = await requisitar<AnimalDTO[]>('/api/animais')
    const historicos = await Promise.all(animais.map(async (animal) => ({
      animal,
      pesagens: await requisitar<PesagemDTO[]>(`/api/animais/${animal.id}/pesagens`),
    })))
    const registros: RegistroRecente[] = historicos
      .flatMap(({ animal, pesagens }) => pesagens.map((pesagem) => ({
        ...pesagem,
        animal: animal.identificacao,
      })))
      .sort((a, b) => b.data.localeCompare(a.data) || b.id - a.id)
      .slice(0, 5)
    renderizarRegistros(registros)
  } catch (erro) {
    mensagem.textContent = erro instanceof Error ? erro.message : String(erro)
  }
}

configurarData()
carregarRegistros()
