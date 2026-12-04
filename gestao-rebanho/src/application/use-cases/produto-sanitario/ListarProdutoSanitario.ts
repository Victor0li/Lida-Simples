import type { ProdutoSanitario } from '../../../domain/entities/ProdutoSanitario.js'
import type { ProdutoSanitarioRepository } from '../../../domain/repositories/ProdutoSanitarioRepositoryContract.js'

export class ListarProdutoSanitario {
  constructor(private readonly repository: ProdutoSanitarioRepository) {}

  async executar(): Promise<ProdutoSanitario[]> {
    return this.repository.listar()
  }
}
