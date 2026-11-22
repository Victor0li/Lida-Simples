import { ErroDeValidacaoAnimal, type AnimalDetalhado } from '../../../domain/entities/Animal.js'
import {
  validateAnimalRepositoryContract,
  type AnimalRepository,
} from '../../../domain/repositories/AnimalRepositoryContract.js'

export class BuscarAnimal {
  private readonly repository: Pick<AnimalRepository, 'buscarPorId'>

  constructor(repository: Partial<AnimalRepository>) {
    this.repository = validateAnimalRepositoryContract(repository, ['buscarPorId'])
  }

  async executar(valor: number | string): Promise<AnimalDetalhado> {
    const id = Number(valor)
    if (!Number.isInteger(id) || id <= 0) throw new ErroDeValidacaoAnimal('Informe um animal válido.')
    const animal = await this.repository.buscarPorId(id)
    if (!animal) throw new ErroDeValidacaoAnimal('Animal não encontrado.')
    return animal
  }
}
