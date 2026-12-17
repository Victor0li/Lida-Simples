import type { Pesagem } from '../entities/Pesagem.js'

export interface PesagemRepository {
  criar(pesagem: Pesagem): Promise<Pesagem>
  listarPorAnimal(animalId: number): Promise<Pesagem[]>
  buscarAnimalAtivoPorId(animalId: number): Promise<{ id: number } | null>
}
