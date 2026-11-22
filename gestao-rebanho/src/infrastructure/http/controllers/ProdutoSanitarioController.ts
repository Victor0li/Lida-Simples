import type { Request, Response } from 'express'
import type { CriarProdutoSanitario } from '../../../application/use-cases/produto-sanitario/CriarProdutoSanitario.js'
import type { ListarProdutoSanitario } from '../../../application/use-cases/produto-sanitario/ListarProdutoSanitario.js'
import { respondError } from '../respondError.js'

export class ProdutoSanitarioController {
  private readonly listarProdutos: ListarProdutoSanitario
  private readonly criarProduto: CriarProdutoSanitario

  constructor(listarProdutos: ListarProdutoSanitario, criarProduto: CriarProdutoSanitario) {
    this.listarProdutos = listarProdutos
    this.criarProduto = criarProduto
  }

  async listar(_requisicao: Request, resposta: Response): Promise<void> {
    try {
      resposta.json(await this.listarProdutos.executar())
    } catch (erro) {
      respondError(resposta, erro)
    }
  }

  async criar(requisicao: Request, resposta: Response): Promise<void> {
    try {
      resposta.status(201).json(await this.criarProduto.executar(requisicao.body))
    } catch (erro) {
      respondError(resposta, erro)
    }
  }
}
