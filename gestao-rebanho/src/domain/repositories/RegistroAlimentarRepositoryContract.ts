import type { Alimento } from '../entities/Alimento.js'
import type { RegistroAlimentar } from '../entities/RegistroAlimentar.js'

export interface RegistroAlimentarRepository {
  registrarConsumo(registro: RegistroAlimentar): Promise<RegistroAlimentar>
  buscarAnimalAtivoPorId(animalId: number): Promise<{ id: number } | null>
  buscarAlimentoPorId(alimentoId: number): Promise<Alimento | null>
}

export function validateRegistroAlimentarRepositoryContract<
  T extends Partial<RegistroAlimentarRepository>,
  K extends keyof RegistroAlimentarRepository,
>(repository: T, methods: readonly K[]): Pick<RegistroAlimentarRepository, K> {
  for (const method of methods) {
    if (typeof repository?.[method] !== 'function') {
      throw new TypeError(`O repositório de RegistroAlimentar deve implementar ${String(method)}().`)
    }
  }
  return repository as unknown as Pick<RegistroAlimentarRepository, K>
}
