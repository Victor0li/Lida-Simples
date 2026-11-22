import {
  validatePropriedadeRepositoryContract,
  type PropriedadeRepository,
  type PropriedadeResumo,
} from '../../../domain/repositories/PropriedadeRepositoryContract.js'

export class ListarPropriedade {
  private readonly propriedadeRepository: Pick<PropriedadeRepository, 'listar'>

  constructor(propriedadeRepository: Partial<PropriedadeRepository>) {
    this.propriedadeRepository = validatePropriedadeRepositoryContract(propriedadeRepository, ['listar'])
  }

  async executar(): Promise<PropriedadeResumo[]> {
    return this.propriedadeRepository.listar()
  }
}
