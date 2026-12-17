import type { ControleCarenciaDetalhado } from '../../../domain/entities/ControleCarencia.js'
import type { ControleCarenciaRepository } from '../../../domain/repositories/ControleCarenciaRepositoryContract.js'

export class ListarControleCarencia {
  constructor(private readonly repository: ControleCarenciaRepository) {}

  async executar(): Promise<ControleCarenciaDetalhado[]> {
    return this.repository.listar()
  }
}
