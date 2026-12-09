import { ErroDeValidacaoPropriedade } from '../../../domain/entities/Propriedade.js'
import type { PropriedadeRepository } from '../../../domain/repositories/PropriedadeRepositoryContract.js'

export class ExcluirPropriedade {
  constructor(private readonly propriedadeRepository: PropriedadeRepository) {}

  async executar(valor: number | string): Promise<void> {
    const id = Number(valor)
    if (!Number.isInteger(id) || id <= 0) {
      throw new ErroDeValidacaoPropriedade('Informe uma propriedade válida.')
    }
    const excluida = await this.propriedadeRepository.excluir(id)
    if (!excluida) {
      throw new ErroDeValidacaoPropriedade('Propriedade não encontrada.')
    }
  }
}
