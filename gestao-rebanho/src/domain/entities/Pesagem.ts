export class ErroDeValidacao extends Error {
  constructor(mensagem: string) {
    super(mensagem)
    this.name = 'ErroDeValidacao'
  }
}

export interface PesagemProps {
  id?: number | string | null
  animalId: number | string
  data: string
  pesoKg: number | string
}

export interface PesagemComVariacao {
  id: number | null
  animalId: number
  data: string
  pesoKg: number
  variacaoKg: number | null
}

function dataEhValida(data: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(data)) return false

  const [ano, mes, dia] = data.split('-').map(Number)
  const dataUtc = new Date(Date.UTC(ano, mes - 1, dia))

  return dataUtc.getUTCFullYear() === ano
    && dataUtc.getUTCMonth() === mes - 1
    && dataUtc.getUTCDate() === dia
}

export class Pesagem {
  readonly id: number | null
  readonly animalId: number
  readonly data: string
  readonly pesoKg: number

  constructor({ id = null, animalId, data, pesoKg }: PesagemProps) {
    const animalIdNumerico = Number(animalId)
    const pesoNumerico = Number(pesoKg)

    if (!Number.isInteger(animalIdNumerico) || animalIdNumerico <= 0) {
      throw new ErroDeValidacao('Selecione um animal válido.')
    }

    if (typeof data !== 'string' || !dataEhValida(data)) {
      throw new ErroDeValidacao('Informe uma data válida no formato AAAA-MM-DD.')
    }

    if (!Number.isFinite(pesoNumerico) || pesoNumerico <= 0) {
      throw new ErroDeValidacao('O peso deve ser maior que zero.')
    }

    this.id = id === null ? null : Number(id)
    this.animalId = animalIdNumerico
    this.data = data
    this.pesoKg = pesoNumerico
  }
}
