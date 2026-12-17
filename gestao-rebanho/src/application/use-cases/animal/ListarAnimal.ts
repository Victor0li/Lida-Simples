import type { AnimalDetalhado } from '../../../domain/entities/Animal.js'
import type { AnimalRepository } from '../../../domain/repositories/AnimalRepositoryContract.js'

export class ListarAnimal {
  constructor(private readonly animalRepository: AnimalRepository) {}

  async executar(): Promise<AnimalDetalhado[]> {
    return this.animalRepository.listar()
  }
}
