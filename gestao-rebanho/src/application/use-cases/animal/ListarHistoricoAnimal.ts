import { ErroDeValidacaoAnimal, type HistoricoAnimalItem } from '../../../domain/entities/Animal.js'
import {
  validateAnimalRepositoryContract,
  type AnimalRepository,
} from '../../../domain/repositories/AnimalRepositoryContract.js'

export class ListarHistoricoAnimal {
  private readonly repository: Pick<AnimalRepository, 'listarHistorico'>

  constructor(repository: Partial<AnimalRepository>) {
    this.repository = validateAnimalRepositoryContract(repository, ['listarHistorico'])
  }

  async executar(valor: number | string): Promise<HistoricoAnimalItem[]> {
    const id = Number(valor)
    if (!Number.isInteger(id) || id <= 0) throw new ErroDeValidacaoAnimal('Informe um animal válido.')
    return this.repository.listarHistorico(id)
  }
}
