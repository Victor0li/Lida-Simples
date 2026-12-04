import { ErroDeValidacaoAnimal, type HistoricoAnimalItem } from '../../../domain/entities/Animal.js'
import type { AnimalRepository } from '../../../domain/repositories/AnimalRepositoryContract.js'

export class ListarHistoricoAnimal {
  constructor(private readonly repository: AnimalRepository) {}

  async executar(valor: number | string): Promise<HistoricoAnimalItem[]> {
    const id = Number(valor)
    if (!Number.isInteger(id) || id <= 0) throw new ErroDeValidacaoAnimal('Informe um animal válido.')
    return this.repository.listarHistorico(id)
  }
}
