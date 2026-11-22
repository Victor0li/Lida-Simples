import type { Alimento } from '../../../domain/entities/Alimento.js'
import {
  validateAlimentoRepositoryContract,
  type AlimentoRepository,
} from '../../../domain/repositories/AlimentoRepositoryContract.js'

export class ListarAlimento {
  private readonly repository: Pick<AlimentoRepository, 'listar'>

  constructor(repository: Partial<AlimentoRepository>) {
    this.repository = validateAlimentoRepositoryContract(repository, ['listar'])
  }

  async executar(): Promise<Alimento[]> {
    return this.repository.listar()
  }
}
