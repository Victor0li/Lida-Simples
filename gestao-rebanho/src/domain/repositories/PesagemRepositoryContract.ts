import type { Pesagem } from '../entities/Pesagem.js'

export interface AnimalAtivoResumo {
  id: number
  identificacao: string
}

export interface PesagemRepository {
  criar(pesagem: Pesagem): Promise<Pesagem>
  listarPorAnimal(animalId: number): Promise<Pesagem[]>
  buscarAnimalAtivoPorId(animalId: number): Promise<AnimalAtivoResumo | null>
  listarAnimaisAtivos(): Promise<AnimalAtivoResumo[]>
}

export function validatePesagemRepositoryContract<
  T extends Partial<PesagemRepository>,
  K extends keyof PesagemRepository,
>(repository: T, methods: readonly K[]): Pick<PesagemRepository, K> {
  for (const method of methods) {
    if (typeof repository?.[method] !== 'function') {
      throw new TypeError(`O repositório de Pesagem deve implementar ${String(method)}().`)
    }
  }

  return repository as unknown as Pick<PesagemRepository, K>
}
