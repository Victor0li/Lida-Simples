import { ErroDeValidacaoAnimal, type AnimalDetalhado } from '../../../domain/entities/Animal.js'
import type { AnimalRepository } from '../../../domain/repositories/AnimalRepositoryContract.js'

export class BuscarAnimal {
  constructor(private readonly repository: AnimalRepository) {}

  async executar(valor: number | string): Promise<AnimalDetalhado> {
    const id = Number(valor)
    if (!Number.isInteger(id) || id <= 0) throw new ErroDeValidacaoAnimal('Informe um animal válido.')
    const animal = await this.repository.buscarPorId(id)
    if (!animal) throw new ErroDeValidacaoAnimal('Animal não encontrado.')
    return animal
  }
}
