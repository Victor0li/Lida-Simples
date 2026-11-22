export class ErroDeValidacaoManejo extends Error {
  constructor(mensagem: string) {
    super(mensagem)
    this.name = 'ErroDeValidacaoManejo'
  }
}

export type TipoManejo =
  | 'SANITARIO'
  | 'REPRODUTIVO'
  | 'PESAGEM'
  | 'VACINACAO'
  | 'DESMAME'
  | 'OUTRO'

export interface ManejoProps {
  id?: number | string | null
  animalId: number | string
  produtoSanitarioId?: number | string | null
  data: string
  tipo: string
  descricao?: string | null
}

const TIPOS_MANEJO = new Set<string>([
  'SANITARIO',
  'REPRODUTIVO',
  'PESAGEM',
  'VACINACAO',
  'DESMAME',
  'OUTRO',
])

function dataEhValida(data: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(data)) return false
  const [ano, mes, dia] = data.split('-').map(Number)
  const dataUtc = new Date(Date.UTC(ano, mes - 1, dia))
  return dataUtc.getUTCFullYear() === ano
    && dataUtc.getUTCMonth() === mes - 1
    && dataUtc.getUTCDate() === dia
}

export class Manejo {
  readonly id: number | null
  readonly animalId: number
  readonly produtoSanitarioId: number | null
  readonly data: string
  readonly tipo: TipoManejo
  readonly descricao: string | null

  constructor({
    id = null,
    animalId,
    produtoSanitarioId = null,
    data,
    tipo,
    descricao = null,
  }: ManejoProps) {
    const animalIdNumerico = Number(animalId)
    if (!Number.isInteger(animalIdNumerico) || animalIdNumerico <= 0) {
      throw new ErroDeValidacaoManejo('Selecione um animal válido.')
    }

    if (typeof data !== 'string' || !dataEhValida(data)) {
      throw new ErroDeValidacaoManejo('Informe uma data válida no formato AAAA-MM-DD.')
    }

    const tipoNormalizado = typeof tipo === 'string' ? tipo.trim().toUpperCase() : ''
    if (!TIPOS_MANEJO.has(tipoNormalizado)) {
      throw new ErroDeValidacaoManejo('Informe um tipo de manejo válido.')
    }

    let produtoIdNumerico: number | null = null
    if (produtoSanitarioId !== null && produtoSanitarioId !== '' && produtoSanitarioId !== undefined) {
      const parsed = Number(produtoSanitarioId)
      if (!Number.isInteger(parsed) || parsed <= 0) {
        throw new ErroDeValidacaoManejo('Selecione um produto sanitário válido.')
      }
      produtoIdNumerico = parsed
    }

    this.id = id === null ? null : Number(id)
    this.animalId = animalIdNumerico
    this.produtoSanitarioId = produtoIdNumerico
    this.data = data
    this.tipo = tipoNormalizado as TipoManejo
    this.descricao = typeof descricao === 'string' && descricao.trim() ? descricao.trim() : null
  }
}
