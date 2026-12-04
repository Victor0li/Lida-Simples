import type { Alimento } from '../../../domain/entities/Alimento.js'
import type { AlimentoRepository } from '../../../domain/repositories/AlimentoRepositoryContract.js'

export class ListarAlimento {
  constructor(private readonly repository: AlimentoRepository) {}

  async executar(): Promise<Alimento[]> {
    return this.repository.listar()
  }
}
