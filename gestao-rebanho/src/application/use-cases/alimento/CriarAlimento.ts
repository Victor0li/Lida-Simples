import { Alimento, ErroDeValidacaoAlimento, type AlimentoProps } from '../../../domain/entities/Alimento.js'
import {
  validateAlimentoRepositoryContract,
  type AlimentoRepository,
} from '../../../domain/repositories/AlimentoRepositoryContract.js'

export class CriarAlimento {
  private readonly repository: Pick<AlimentoRepository, 'criar' | 'buscarPropriedadePorId'>

  constructor(repository: Partial<AlimentoRepository>) {
    this.repository = validateAlimentoRepositoryContract(repository, ['criar', 'buscarPropriedadePorId'])
  }

  async executar(dados: AlimentoProps): Promise<Alimento> {
    const alimento = new Alimento(dados)
    const propriedade = await this.repository.buscarPropriedadePorId(alimento.propriedadeId)
    if (!propriedade) {
      throw new ErroDeValidacaoAlimento('A propriedade selecionada não existe.')
    }
    return this.repository.criar(alimento)
  }
}
