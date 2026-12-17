import { requisitar } from './api.js'
import type { AnimalDTO, PropriedadeDTO } from './api.js'
import { filtrarAnimaisPorIdentificacao, textoContagem } from './rebanho-utils.js'

const $ = <T extends HTMLElement = HTMLElement>(seletor: string): T => document.querySelector<T>(seletor)!
const listaAnimais = $('#lista-animais')
const busca = $<HTMLInputElement>('#busca-animal')
const acaoCadastro = $<HTMLAnchorElement>('#acao-cadastro')
const avisoSemPropriedade = $('#aviso-sem-propriedade')
const vazioTitulo = $('#vazio-animais-titulo')
const vazioTexto = $('#vazio-animais-texto')
const vazioAcao = $<HTMLAnchorElement>('#vazio-animais-acao')
let animais: AnimalDTO[] = []

function atualizarOrientacaoPropriedade(semPropriedade: boolean): void {
  avisoSemPropriedade.hidden = !semPropriedade
  if (semPropriedade) {
    acaoCadastro.href = '/pages/propriedades.html'
    acaoCadastro.querySelector('span')!.textContent = 'Cadastrar propriedade'
    vazioTitulo.textContent = 'Cadastre uma propriedade primeiro'
    vazioTexto.textContent = 'Para adicionar animais ao rebanho, crie uma propriedade.'
    vazioAcao.href = '/pages/propriedades.html'
    vazioAcao.textContent = 'Cadastrar propriedade'
    return
  }
  acaoCadastro.href = '/pages/cadastrar-animal.html'
  acaoCadastro.querySelector('span')!.textContent = 'Adicionar animal'
  vazioTitulo.textContent = 'Nenhum animal cadastrado'
  vazioTexto.textContent = 'Adicione o primeiro animal para começar seu rebanho.'
  vazioAcao.href = '/pages/cadastrar-animal.html'
  vazioAcao.textContent = 'Cadastrar primeiro animal'
}

function nomeCapitalizado(valor: string | null | undefined): string {
  if (!valor) return 'Não informado'
  return valor.charAt(0) + valor.slice(1).toLocaleLowerCase('pt-BR')
}

function criarCardAnimal(animal: AnimalDTO): HTMLElement {
  const card = document.createElement('article')
  card.className = 'card-animal'
  card.tabIndex = 0
  card.innerHTML = `<div class="card-animal__topo"><span class="card-animal__icone"><img src="/assets/icons/animal.svg" alt="" width="18" height="21"></span><span class="status status--${animal.status.toLocaleLowerCase('pt-BR')}"><i></i>${nomeCapitalizado(animal.status)}</span></div><strong>${animal.identificacao}</strong><p>${animal.raca || 'Sem raça'} <span>·</span> ${nomeCapitalizado(animal.sexo)}</p><footer><span>${animal.propriedadeNome || 'Propriedade não informada'}</span><img src="/assets/icons/avancar.svg" alt="" width="17" height="17"></footer>`
  card.addEventListener('click', () => location.assign(`/pages/detalhes-animal.html?id=${animal.id}`))
  return card
}

function renderizarAnimais(): void {
  const filtrados = filtrarAnimaisPorIdentificacao(animais, busca.value)
  listaAnimais.replaceChildren(...filtrados.map(criarCardAnimal))
  $('#resultado-contagem').textContent = filtrados.length
    ? textoContagem(filtrados.length, 'animal encontrado', 'animais encontrados')
    : (animais.length ? 'Nenhum animal encontrado para esta busca' : '')
  $('#estado-animais-vazio').hidden = animais.length !== 0 || busca.value.trim() !== ''
}

async function carregarRebanho(): Promise<void> {
  try {
    const [animaisCarregados, propriedades] = await Promise.all([
      requisitar<AnimalDTO[]>('/api/animais'),
      requisitar<PropriedadeDTO[]>('/api/propriedades'),
    ])
    animais = animaisCarregados
    atualizarOrientacaoPropriedade(propriedades.length === 0)
    renderizarAnimais()
  } catch (erro) {
    $('#mensagem-rebanho').textContent = erro instanceof Error ? erro.message : String(erro)
  }
}

busca.addEventListener('input', () => renderizarAnimais())
carregarRebanho()
