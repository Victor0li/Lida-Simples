import { ProdutoSanitario, type ProdutoSanitarioProps } from '../../../domain/entities/ProdutoSanitario.js'
import {
  validateProdutoSanitarioRepositoryContract,
  type ProdutoSanitarioRepository,
} from '../../../domain/repositories/ProdutoSanitarioRepositoryContract.js'

export class CriarProdutoSanitario {
  private readonly repository: Pick<ProdutoSanitarioRepository, 'criar'>

  constructor(repository: Partial<ProdutoSanitarioRepository>) {
    this.repository = validateProdutoSanitarioRepositoryContract(repository, ['criar'])
  }

  async executar(dados: ProdutoSanitarioProps): Promise<ProdutoSanitario> {
    const produto = new ProdutoSanitario(dados)
    return this.repository.criar(produto)
  }
}
