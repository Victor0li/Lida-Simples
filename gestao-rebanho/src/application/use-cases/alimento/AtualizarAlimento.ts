import { Alimento, ErroDeValidacaoAlimento, type AlimentoProps } from '../../../domain/entities/Alimento.js'
import {
  validateAlimentoRepositoryContract,
  type AlimentoRepository,
} from '../../../domain/repositories/AlimentoRepositoryContract.js'

export class AtualizarAlimento {
  private readonly repository: Pick<AlimentoRepository, 'buscarPorId' | 'atualizar'>

  constructor(repository: Partial<AlimentoRepository>) {
    this.repository = validateAlimentoRepositoryContract(repository, ['buscarPorId', 'atualizar'])
  }

  async executar(valorId: number | string, dados: Omit<AlimentoProps, 'id' | 'propriedadeId'>): Promise<Alimento | null> {
    const id = Number(valorId)
    if (!Number.isInteger(id) || id <= 0) {
      throw new ErroDeValidacaoAlimento('Informe um alimento válido.')
    }
    const atual = await this.repository.buscarPorId(id)
    if (!atual) {
      throw new ErroDeValidacaoAlimento('Alimento não encontrado.')
    }
    const alimento = new Alimento({
      ...dados,
      id: atual.id,
      propriedadeId: atual.propriedadeId,
    })
    return this.repository.atualizar(alimento)
  }
}
