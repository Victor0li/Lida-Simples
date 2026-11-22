import type { Animal, AnimalDetalhado, HistoricoAnimalItem } from '../entities/Animal.js'
import type { PropriedadeResumo } from './PropriedadeRepositoryContract.js'

export interface AnimalRepository {
  criar(animal: Animal): Promise<AnimalDetalhado>
  listar(): Promise<AnimalDetalhado[]>
  buscarPorId(id: number): Promise<AnimalDetalhado | null>
  atualizar(animal: Animal): Promise<AnimalDetalhado | null>
  listarHistorico(animalId: number): Promise<HistoricoAnimalItem[]>
  buscarPorIdentificacaoNaPropriedade(identificacao: string, propriedadeId: number): Promise<{ id: number } | null>
  buscarPropriedadePorId(id: number): Promise<PropriedadeResumo | null>
}

export function validateAnimalRepositoryContract<
  T extends Partial<AnimalRepository>,
  K extends keyof AnimalRepository,
>(repository: T, methods: readonly K[]): Pick<AnimalRepository, K> {
  for (const method of methods) {
    if (typeof repository?.[method] !== 'function') {
      throw new TypeError(`O repositório de Animal deve implementar ${String(method)}().`)
    }
  }

  return repository as unknown as Pick<AnimalRepository, K>
}
