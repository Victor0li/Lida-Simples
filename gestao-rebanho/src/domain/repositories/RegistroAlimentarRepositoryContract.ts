import type { Alimento } from '../entities/Alimento.js'
import type { RegistroAlimentar } from '../entities/RegistroAlimentar.js'

export interface RegistroAlimentarRepository {
  registrarConsumo(registro: RegistroAlimentar): Promise<RegistroAlimentar>
  buscarAnimalAtivoPorId(animalId: number): Promise<{ id: number } | null>
  buscarAlimentoPorId(alimentoId: number): Promise<Alimento | null>
}
