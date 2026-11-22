import { ErroDeValidacaoAlimento, type Alimento } from '../../../domain/entities/Alimento.js'
import {
  validateAlimentoRepositoryContract,
  type AlimentoRepository,
} from '../../../domain/repositories/AlimentoRepositoryContract.js'

export class BuscarAlimento {
  private readonly repository: Pick<AlimentoRepository, 'buscarPorId'>

  constructor(repository: Partial<AlimentoRepository>) {
    this.repository = validateAlimentoRepositoryContract(repository, ['buscarPorId'])
  }

  async executar(valor: number | string): Promise<Alimento> {
    const id = Number(valor)
    if (!Number.isInteger(id) || id <= 0) {
      throw new ErroDeValidacaoAlimento('Informe um alimento válido.')
    }
    const alimento = await this.repository.buscarPorId(id)
    if (!alimento) {
      throw new ErroDeValidacaoAlimento('Alimento não encontrado.')
    }
    return alimento
  }
}
