import { requisitar, type AnimalDTO, type HistoricoAnimalDTO, type PesagemDTO } from './api.js'

const id = Number(new URLSearchParams(location.search).get('id'))
const $ = <T extends HTMLElement = HTMLElement>(seletor: string): T => document.querySelector<T>(seletor)!
const capitalizar = (valor: string | null | undefined): string =>
  (valor ? valor.charAt(0) + valor.slice(1).toLocaleLowerCase('pt-BR') : 'Não informado')
const dataBr = (valor: string | null | undefined): string =>
  (valor ? valor.slice(0, 10).split('-').reverse().join('/') : 'Não informada')
const peso = (valor: number | string): string => Number(valor).toLocaleString('pt-BR', { maximumFractionDigits: 2 })

function renderizarPeso(pesagens: PesagemDTO[]): void {
  const alvo = $('#peso-conteudo')
  if (!pesagens.length) {
    alvo.innerHTML = `<div class="estado-vazio"><span class="icone-vazio"><img src="/assets/icons/balanca.svg" alt="" width="22" height="22"></span><strong>Nenhuma pesagem registrada</strong><p>Registre a primeira pesagem para começar<br>a acompanhar a evolução do peso.</p><a class="botao-primario" href="/pages/pesagens.html?animalId=${id}&origem=animal">Registrar primeira pesagem</a></div>`
    return
  }
  const ultimo = pesagens.at(-1)!
  const anterior = pesagens.at(-2)
  const variacao = anterior ? Number((ultimo.pesoKg - anterior.pesoKg).toFixed(2)) : null
  alvo.innerHTML = `<div class="resumo-peso"><div><small>Último peso</small><strong>${peso(ultimo.pesoKg)} <em>kg</em></strong></div><div><small>Peso anterior</small><strong>${anterior ? peso(anterior.pesoKg) : '—'} <em>${anterior ? 'kg' : ''}</em></strong></div><div><small>Variação</small><strong class="variacao ${variacao !== null && variacao < 0 ? 'negativa' : ''}">${variacao === null ? '—' : `${variacao >= 0 ? '+' : ''}${peso(variacao)} <em>kg</em>`}</strong></div></div><div class="rodape-peso"><span>↗ &nbsp;Histórico de pesagens</span><span>${pesagens.length} registros</span></div>`
}

function renderizarHistorico(registros: HistoricoAnimalDTO[]): void {
  $('#total-historico').textContent = `${registros.length} registros`
  if (!registros.length) {
    $('#historico').innerHTML = '<div class="estado-vazio"><span class="icone-vazio">☷</span><strong>Nenhum registro por aqui</strong><p>As pesagens e os manejos deste animal<br>aparecerão aqui assim que forem registrados.</p></div>'
    return
  }
  $('#historico').innerHTML = registros
    .map((r) => `<article class="registro"><span class="registro__icone"><img src="${r.tipo === 'PESAGEM' ? '/assets/icons/balanca.svg' : '/assets/icons/manejos.svg'}" alt="" width="18" height="18"></span><div><strong>${capitalizar(r.tipo)}</strong><p>${r.informacao}</p></div><time>${dataBr(r.data)}</time></article>`)
    .join('')
}

async function carregar(): Promise<void> {
  if (!id) {
    $('#mensagem').textContent = 'Informe um animal válido.'
    return
  }
  try {
    const [animal, pesagens, historico] = await Promise.all([
      requisitar<AnimalDTO>(`/api/animais/${id}`),
      requisitar<PesagemDTO[]>(`/api/animais/${id}/pesagens`),
      requisitar<HistoricoAnimalDTO[]>(`/api/animais/${id}/historico`),
    ])
    $('#identificacao').textContent = animal.identificacao
    $<HTMLAnchorElement>('#editar-animal').href = `/pages/cadastrar-animal.html?id=${id}&origem=animal`
    $<HTMLAnchorElement>('#registrar-pesagem').href = `/pages/pesagens.html?animalId=${id}&origem=animal`
    $('#status').innerHTML = `<i></i>${capitalizar(animal.status)}`
    const dados: [string, string | null | undefined][] = [
      ['Raça', animal.raca],
      ['Sexo', capitalizar(animal.sexo)],
      ['Propriedade', animal.propriedadeNome],
    ]
    $('#informacoes').innerHTML = dados.map(([termo, valor]) => `<div><dt>${termo}</dt><dd>${valor || 'Não informado'}</dd></div>`).join('')
    renderizarPeso(pesagens)
    renderizarHistorico(historico)
  } catch (erro) {
    $('#mensagem').textContent = erro instanceof Error ? erro.message : String(erro)
  }
}
carregar()
