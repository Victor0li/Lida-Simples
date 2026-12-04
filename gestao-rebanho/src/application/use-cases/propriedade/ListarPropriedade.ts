import type {
  PropriedadeRepository,
  PropriedadeResumo,
} from '../../../domain/repositories/PropriedadeRepositoryContract.js'

export class ListarPropriedade {
  constructor(private readonly propriedadeRepository: PropriedadeRepository) {}

  async executar(): Promise<PropriedadeResumo[]> {
    return this.propriedadeRepository.listar()
  }
}
