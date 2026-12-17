import { processarRequisicaoLocal } from '../../src/infrastructure/indexeddb/OfflineLidaApi.js'

export interface PropriedadeDTO {
  id: number
  nome: string
}

export interface AnimalDTO {
  id: number
  propriedadeId: number
  identificacao: string
  sexo: string
  raca: string | null
  status: string
  propriedadeNome?: string | null
}

export interface PesagemDTO {
  id: number
  animalId: number
  data: string
  pesoKg: number
  variacaoKg: number | null
}

export interface HistoricoAnimalDTO {
  tipo: string
  data: string
  informacao: string
}

export interface ProdutoSanitarioDTO {
  id: number
  nome: string
  fabricante: string | null
  carenciaDias: number
}

export interface ControleCarenciaDTO {
  id: number
  animalId: number
  produtoSanitarioId: number
  manejoId: number
  dataInicio: string
  dataFim: string
  status: 'EM_CARENCIA' | 'LIBERADO'
  animalIdentificacao: string
  produtoNome: string
}

export interface AlimentoDTO {
  id: number
  propriedadeId: number
  nome: string
  unidade: string
  quantidadeDisponivel: number
}

export interface ManejoDTO {
  id: number
  animalId: number
  produtoSanitarioId: number | null
  data: string
  tipo: string
  descricao: string | null
}

export interface RegistroAlimentarDTO {
  id: number
  animalId: number
  alimentoId: number
  data: string
  quantidade: number
}

export async function requisitar<T = unknown>(url: string, opcoes?: RequestInit): Promise<T> {
  let resposta: { status: number; body?: unknown }
  try {
    resposta = await processarRequisicaoLocal(url, opcoes)
  } catch {
    throw new Error('Não foi possível conectar ao servidor. Tente novamente.')
  }

  const dados = (resposta.body ?? {}) as { mensagem?: string }
  if (resposta.status < 200 || resposta.status >= 300) {
    throw new Error(dados.mensagem || 'Não foi possível concluir a operação.')
  }
  return dados as T
}
