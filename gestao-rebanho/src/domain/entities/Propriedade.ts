export class ErroDeValidacaoPropriedade extends Error {
  constructor(mensagem: string) {
    super(mensagem)
    this.name = 'ErroDeValidacaoPropriedade'
  }
}

export interface PropriedadeProps {
  id?: number | string | null
  nome: string
}

export class Propriedade {
  readonly id: number | null
  readonly nome: string

  constructor(props: PropriedadeProps) {
    const id = props.id !== undefined && props.id !== null ? Number(props.id) : null
    if (id !== null && (!Number.isInteger(id) || id <= 0)) {
      throw new ErroDeValidacaoPropriedade('Informe uma propriedade válida.')
    }

    const nome = String(props.nome ?? '').trim()
    if (!nome) {
      throw new ErroDeValidacaoPropriedade('Informe o nome da propriedade.')
    }

    this.id = id
    this.nome = nome
  }
}
