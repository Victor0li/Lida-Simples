export class ErroDeValidacaoProdutoSanitario extends Error {
  constructor(mensagem: string) {
    super(mensagem)
    this.name = 'ErroDeValidacaoProdutoSanitario'
  }
}

export interface ProdutoSanitarioProps {
  id?: number | string | null
  nome: string
  fabricante?: string | null
  carenciaDias?: number | string
}

export class ProdutoSanitario {
  readonly id: number | null
  readonly nome: string
  readonly fabricante: string | null
  readonly carenciaDias: number

  constructor({ id = null, nome, fabricante = null, carenciaDias = 0 }: ProdutoSanitarioProps) {
    const nomeNormalizado = typeof nome === 'string' ? nome.trim() : ''
    if (!nomeNormalizado) {
      throw new ErroDeValidacaoProdutoSanitario('Informe o nome do produto sanitário.')
    }

    const dias = Number(carenciaDias)
    if (!Number.isInteger(dias) || dias < 0) {
      throw new ErroDeValidacaoProdutoSanitario('Os dias de carência devem ser um número inteiro maior ou igual a zero.')
    }

    this.id = id === null ? null : Number(id)
    this.nome = nomeNormalizado
    this.fabricante = typeof fabricante === 'string' && fabricante.trim() ? fabricante.trim() : null
    this.carenciaDias = dias
  }
}
