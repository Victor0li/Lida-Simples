import type { Manejo } from '../entities/Manejo.js'

export interface ManejoRepository {
  criar(manejo: Manejo): Promise<Manejo>
  buscarAnimalAtivoPorId(animalId: number): Promise<{ id: number } | null>
  marcarAnimalComoMorto(animalId: number): Promise<void>
}

export function validateManejoRepositoryContract<
  T extends Partial<ManejoRepository>,
  K extends keyof ManejoRepository,
>(repository: T, methods: readonly K[]): Pick<ManejoRepository, K> {
  for (const method of methods) {
    if (typeof repository?.[method] !== 'function') {
      throw new TypeError(`O repositório de Manejo deve implementar ${String(method)}().`)
    }
  }
  return repository as unknown as Pick<ManejoRepository, K>
}
