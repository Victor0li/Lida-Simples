export class ErroDeValidacaoAlimento extends Error {
  constructor(mensagem: string) {
    super(mensagem)
    this.name = 'ErroDeValidacaoAlimento'
  }
}

export type UndMedida = 'KG' | 'G' | 'TON' | 'L' | 'ML' | 'SACA'

export interface AlimentoProps {
  id?: number | string | null
  propriedadeId: number | string
  nome: string
  unidade: string
  quantidadeDisponivel?: number | string
}

const UNIDADES_MEDIDA = new Set<string>(['KG', 'G', 'TON', 'L', 'ML', 'SACA'])

export class Alimento {
  readonly id: number | null
  readonly propriedadeId: number
  readonly nome: string
  readonly unidade: UndMedida
  readonly quantidadeDisponivel: number

  constructor({
    id = null,
    propriedadeId,
    nome,
    unidade,
    quantidadeDisponivel = 0,
  }: AlimentoProps) {
    const propriedadeNumerica = Number(propriedadeId)
    if (!Number.isInteger(propriedadeNumerica) || propriedadeNumerica <= 0) {
      throw new ErroDeValidacaoAlimento('Selecione uma propriedade válida.')
    }

    const nomeNormalizado = typeof nome === 'string' ? nome.trim() : ''
    if (!nomeNormalizado) {
      throw new ErroDeValidacaoAlimento('Informe o nome do alimento.')
    }

    const unidadeNormalizada = typeof unidade === 'string' ? unidade.trim().toUpperCase() : ''
    if (!UNIDADES_MEDIDA.has(unidadeNormalizada)) {
      throw new ErroDeValidacaoAlimento('A unidade deve ser KG, G, TON, L, ML ou SACA.')
    }

    const quantidade = Number(quantidadeDisponivel)
    if (!Number.isFinite(quantidade) || quantidade < 0) {
      throw new ErroDeValidacaoAlimento('A quantidade disponível deve ser maior ou igual a zero.')
    }

    this.id = id === null ? null : Number(id)
    this.propriedadeId = propriedadeNumerica
    this.nome = nomeNormalizado
    this.unidade = unidadeNormalizada as UndMedida
    this.quantidadeDisponivel = Number(quantidade.toFixed(3))
  }
}
