import type { ControleCarenciaDetalhado } from '../../../domain/entities/ControleCarencia.js'
import {
  validateControleCarenciaRepositoryContract,
  type ControleCarenciaRepository,
} from '../../../domain/repositories/ControleCarenciaRepositoryContract.js'

export class ListarControleCarencia {
  private readonly repository: Pick<ControleCarenciaRepository, 'listar'>

  constructor(repository: Partial<ControleCarenciaRepository>) {
    this.repository = validateControleCarenciaRepositoryContract(repository, ['listar'])
  }

  async executar(): Promise<ControleCarenciaDetalhado[]> {
    return this.repository.listar()
  }
}
