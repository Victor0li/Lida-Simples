import type { Manejo } from '../entities/Manejo.js'

export interface ManejoRepository {
  criar(manejo: Manejo): Promise<Manejo>
  buscarAnimalAtivoPorId(animalId: number): Promise<{ id: number } | null>
  marcarAnimalComoMorto(animalId: number): Promise<void>
}
