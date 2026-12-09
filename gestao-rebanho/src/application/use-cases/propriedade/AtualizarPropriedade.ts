import {
  ErroDeValidacaoPropriedade,
  Propriedade,
  type PropriedadeProps,
} from '../../../domain/entities/Propriedade.js'
import type {
  PropriedadeRepository,
  PropriedadeResumo,
} from '../../../domain/repositories/PropriedadeRepositoryContract.js'

export class AtualizarPropriedade {
  constructor(private readonly propriedadeRepository: PropriedadeRepository) {}

  async executar(
    valorId: number | string,
    dados: Omit<PropriedadeProps, 'id'>,
  ): Promise<PropriedadeResumo | null> {
    const id = Number(valorId)
    if (!Number.isInteger(id) || id <= 0) {
      throw new ErroDeValidacaoPropriedade('Informe uma propriedade válida.')
    }
    const atual = await this.propriedadeRepository.buscarPorId(id)
    if (!atual) {
      throw new ErroDeValidacaoPropriedade('Propriedade não encontrada.')
    }
    const propriedade = new Propriedade({ ...dados, id: atual.id })
    return this.propriedadeRepository.atualizar(propriedade)
  }
}
