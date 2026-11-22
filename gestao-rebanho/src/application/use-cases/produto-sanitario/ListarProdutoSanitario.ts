import type { ProdutoSanitario } from '../../../domain/entities/ProdutoSanitario.js'
import {
  validateProdutoSanitarioRepositoryContract,
  type ProdutoSanitarioRepository,
} from '../../../domain/repositories/ProdutoSanitarioRepositoryContract.js'

export class ListarProdutoSanitario {
  private readonly repository: Pick<ProdutoSanitarioRepository, 'listar'>

  constructor(repository: Partial<ProdutoSanitarioRepository>) {
    this.repository = validateProdutoSanitarioRepositoryContract(repository, ['listar'])
  }

  async executar(): Promise<ProdutoSanitario[]> {
    return this.repository.listar()
  }
}
