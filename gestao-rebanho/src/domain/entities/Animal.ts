export class ErroDeValidacaoAnimal extends Error {
  constructor(mensagem: string) {
    super(mensagem)
    this.name = 'ErroDeValidacaoAnimal'
  }
}

export class ErroDeConflitoAnimal extends Error {
  constructor(mensagem: string) {
    super(mensagem)
    this.name = 'ErroDeConflitoAnimal'
  }
}

export type SexoAnimal = 'MACHO' | 'FEMEA'
export type StatusAnimal = 'ATIVO' | 'VENDIDO' | 'MORTO'

export interface AnimalProps {
  id?: number | string | null
  propriedadeId: number | string
  identificacao: string
  sexo: string
  raca?: string | null
  status?: string
}

export interface AnimalDetalhado {
  id: number | null
  propriedadeId: number
  identificacao: string
  sexo: SexoAnimal
  raca: string | null
  status: StatusAnimal
  propriedadeNome?: string | null
}

export interface HistoricoAnimalItem {
  tipo: string
  data: string
  informacao: string
}

const SEXOS = new Set<string>(['MACHO', 'FEMEA'])
const STATUS_ANIMAL = new Set<string>(['ATIVO', 'VENDIDO', 'MORTO'])

function inteiroPositivo(valor: unknown, campo: string): number {
  const numero = Number(valor)
  if (!Number.isInteger(numero) || numero <= 0) {
    throw new ErroDeValidacaoAnimal(`Selecione ${campo}.`)
  }
  return numero
}

export class Animal {
  readonly id: number | null
  readonly propriedadeId: number
  readonly identificacao: string
  readonly sexo: SexoAnimal
  readonly raca: string | null
  readonly status: StatusAnimal

  constructor({
    id = null,
    propriedadeId,
    identificacao,
    sexo,
    raca = null,
    status = 'ATIVO',
  }: AnimalProps) {
    const identificacaoNormalizada = typeof identificacao === 'string' ? identificacao.trim() : ''
    const sexoBruto = typeof sexo === 'string' ? sexo.trim().toUpperCase() : ''
    const sexoNormalizado = sexoBruto === 'FÊMEA' ? 'FEMEA' : sexoBruto
    const statusNormalizado = typeof status === 'string' ? status.trim().toUpperCase() : ''

    if (!identificacaoNormalizada) {
      throw new ErroDeValidacaoAnimal('Informe a identificação do animal.')
    }
    if (!SEXOS.has(sexoNormalizado)) {
      throw new ErroDeValidacaoAnimal('O sexo deve ser MACHO ou FEMEA.')
    }
    if (!STATUS_ANIMAL.has(statusNormalizado)) {
      throw new ErroDeValidacaoAnimal('O status deve ser ATIVO, VENDIDO ou MORTO.')
    }

    this.id = id === null ? null : inteiroPositivo(id, 'um animal válido')
    this.propriedadeId = inteiroPositivo(propriedadeId, 'uma propriedade válida')
    this.identificacao = identificacaoNormalizada
    this.sexo = sexoNormalizado as SexoAnimal
    this.raca = typeof raca === 'string' && raca.trim() ? raca.trim() : null
    this.status = statusNormalizado as StatusAnimal
  }
}
