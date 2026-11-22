import { requisitar } from './api.js'
import type { ControleCarenciaDTO } from './api.js'

const listaPrazos = document.querySelector<HTMLElement>('#lista-prazos')!
const qtdTodos = document.querySelector<HTMLElement>('#qtd-todos')!
const mensagem = document.querySelector<HTMLElement>('#mensagem')!
const botoesFiltro = Array.from(document.querySelectorAll<HTMLButtonElement>('.aba-prazo'))

let carencias: ControleCarenciaDTO[] = []
let filtroAtual = 'TODOS'

function formatarData(data: string): string {
  const [ano, mes, dia] = data.split('-')
  return `${dia}/${mes}/${ano}`
}

function renderizar(): void {
  qtdTodos.textContent = String(carencias.length)

  const filtradas = carencias.filter((item) => {
    if (filtroAtual === 'EM_ANDAMENTO') return item.status === 'EM_CARENCIA'
    if (filtroAtual === 'LIBERADOS') return item.status === 'LIBERADO'
    return true
  })

  if (filtradas.length === 0) {
    listaPrazos.innerHTML = '<div class="card-prazo"><p class="card-prazo__detalhe">Nenhuma carência encontrada para este filtro.</p></div>'
    return
  }

  listaPrazos.innerHTML = filtradas
    .map((item) => {
      const liberado = item.status === 'LIBERADO'
      const badgeClass = liberado ? 'badge-prazo--liberado' : 'badge-prazo--andamento'
      const badgeText = liberado ? '• Liberado' : '• Em andamento'
      return `<article class="card-prazo">
        <div class="card-prazo__topo">
          <div class="card-prazo__titulo">
            <span class="card-prazo__icone"><img src="/assets/icons/medicamento.svg" alt="" width="18" height="18"></span>
            <div><strong>${item.animalIdentificacao}</strong><small>Medicamento</small></div>
          </div>
          <span class="badge-prazo ${badgeClass}">${badgeText}</span>
        </div>
        <p class="card-prazo__detalhe">Carência de ${item.produtoNome}</p>
        <div class="card-prazo__data">
          <img src="/assets/icons/calendario-data.svg" alt="" width="14" height="14">
          <span>${formatarData(item.dataFim)}</span>
        </div>
      </article>`
    })
    .join('')
}

for (const botao of botoesFiltro) {
  botao.addEventListener('click', () => {
    filtroAtual = botao.dataset.filtro || 'TODOS'
    for (const item of botoesFiltro) item.classList.toggle('ativa', item === botao)
    renderizar()
  })
}

async function carregar(): Promise<void> {
  try {
    carencias = await requisitar<ControleCarenciaDTO[]>('/api/carencias')
    renderizar()
  } catch (erro) {
    mensagem.textContent = erro instanceof Error ? erro.message : String(erro)
  }
}

carregar()
