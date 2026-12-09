import type { Response } from 'express'

const ERROS_DE_VALIDACAO = new Set([
  'ErroDeValidacao',
  'ErroDeValidacaoAnimal',
  'ErroDeValidacaoPropriedade',
  'ErroDeValidacaoManejo',
  'ErroDeValidacaoProdutoSanitario',
  'ErroDeValidacaoAlimento',
  'ErroDeValidacaoRegistroAlimentar',
])

export function respondError(resposta: Response, erro: unknown): void {
  if (erro instanceof Error) {
    if (ERROS_DE_VALIDACAO.has(erro.name)) {
      resposta.status(400).json({ mensagem: erro.message })
      return
    }

    if (erro.name === 'ErroDeConflitoAnimal') {
      resposta.status(409).json({ mensagem: erro.message })
      return
    }
  }

  console.error(erro)
  resposta.status(500).json({ mensagem: 'Não foi possível concluir a operação.' })
}
