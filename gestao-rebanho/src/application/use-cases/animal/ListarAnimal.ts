import type { AnimalDetalhado } from '../../../domain/entities/Animal.js'
import {
  validateAnimalRepositoryContract,
  type AnimalRepository,
} from '../../../domain/repositories/AnimalRepositoryContract.js'

export class ListarAnimal {
  private readonly animalRepository: Pick<AnimalRepository, 'listar'>

  constructor(animalRepository: Partial<AnimalRepository>) {
    this.animalRepository = validateAnimalRepositoryContract(animalRepository, ['listar'])
  }

  async executar(): Promise<AnimalDetalhado[]> {
    return this.animalRepository.listar()
  }
}
