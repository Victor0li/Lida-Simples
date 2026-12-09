import { ErroDeValidacaoPropriedade } from '../../../domain/entities/Propriedade.js'
import type {
  PropriedadeRepository,
  PropriedadeResumo,
} from '../../../domain/repositories/PropriedadeRepositoryContract.js'

export class BuscarPropriedade {
  constructor(private readonly propriedadeRepository: PropriedadeRepository) {}

  async executar(valor: number | string): Promise<PropriedadeResumo> {
    const id = Number(valor)
    if (!Number.isInteger(id) || id <= 0) {
      throw new ErroDeValidacaoPropriedade('Informe uma propriedade válida.')
    }
    const propriedade = await this.propriedadeRepository.buscarPorId(id)
    if (!propriedade) {
      throw new ErroDeValidacaoPropriedade('Propriedade não encontrada.')
    }
    return propriedade
  }
}
