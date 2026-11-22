export class ErroDeValidacaoRegistroAlimentar extends Error {
  constructor(mensagem: string) {
    super(mensagem)
    this.name = 'ErroDeValidacaoRegistroAlimentar'
  }
}

export interface RegistroAlimentarProps {
  id?: number | string | null
  animalId: number | string
  alimentoId: number | string
  data: string
  quantidade: number | string
}

function dataEhValida(data: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(data)) return false
  const [ano, mes, dia] = data.split('-').map(Number)
  const dataUtc = new Date(Date.UTC(ano, mes - 1, dia))
  return dataUtc.getUTCFullYear() === ano
    && dataUtc.getUTCMonth() === mes - 1
    && dataUtc.getUTCDate() === dia
}

export class RegistroAlimentar {
  readonly id: number | null
  readonly animalId: number
  readonly alimentoId: number
  readonly data: string
  readonly quantidade: number

  constructor({ id = null, animalId, alimentoId, data, quantidade }: RegistroAlimentarProps) {
    const animalIdNumerico = Number(animalId)
    if (!Number.isInteger(animalIdNumerico) || animalIdNumerico <= 0) {
      throw new ErroDeValidacaoRegistroAlimentar('Selecione um animal válido.')
    }

    const alimentoIdNumerico = Number(alimentoId)
    if (!Number.isInteger(alimentoIdNumerico) || alimentoIdNumerico <= 0) {
      throw new ErroDeValidacaoRegistroAlimentar('Selecione um alimento válido.')
    }

    if (typeof data !== 'string' || !dataEhValida(data)) {
      throw new ErroDeValidacaoRegistroAlimentar('Informe uma data válida no formato AAAA-MM-DD.')
    }

    const quantidadeNumerica = Number(quantidade)
    if (!Number.isFinite(quantidadeNumerica) || quantidadeNumerica <= 0) {
      throw new ErroDeValidacaoRegistroAlimentar('A quantidade consumida deve ser maior que zero.')
    }

    this.id = id === null ? null : Number(id)
    this.animalId = animalIdNumerico
    this.alimentoId = alimentoIdNumerico
    this.data = data
    this.quantidade = Number(quantidadeNumerica.toFixed(3))
  }
}
