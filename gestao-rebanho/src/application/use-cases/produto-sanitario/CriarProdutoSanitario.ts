import { ProdutoSanitario, type ProdutoSanitarioProps } from '../../../domain/entities/ProdutoSanitario.js'
import type { ProdutoSanitarioRepository } from '../../../domain/repositories/ProdutoSanitarioRepositoryContract.js'

export class CriarProdutoSanitario {
  constructor(private readonly repository: ProdutoSanitarioRepository) {}

  async executar(dados: ProdutoSanitarioProps): Promise<ProdutoSanitario> {
    const produto = new ProdutoSanitario(dados)
    return this.repository.criar(produto)
  }
}
