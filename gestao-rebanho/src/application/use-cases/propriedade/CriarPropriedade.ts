import { Propriedade, type PropriedadeProps } from '../../../domain/entities/Propriedade.js'
import type {
  PropriedadeRepository,
  PropriedadeResumo,
} from '../../../domain/repositories/PropriedadeRepositoryContract.js'

export class CriarPropriedade {
  constructor(private readonly propriedadeRepository: PropriedadeRepository) {}

  async executar(dados: Omit<PropriedadeProps, 'id'>): Promise<PropriedadeResumo> {
    const propriedade = new Propriedade(dados)
    return this.propriedadeRepository.criar(propriedade)
  }
}
