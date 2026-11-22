import type { Alimento } from '../entities/Alimento.js'
import type { PropriedadeResumo } from './PropriedadeRepositoryContract.js'

export interface AlimentoRepository {
  listar(): Promise<Alimento[]>
  criar(alimento: Alimento): Promise<Alimento>
  buscarPorId(id: number): Promise<Alimento | null>
  atualizar(alimento: Alimento): Promise<Alimento | null>
  buscarPropriedadePorId(id: number): Promise<PropriedadeResumo | null>
}

export function validateAlimentoRepositoryContract<
  T extends Partial<AlimentoRepository>,
  K extends keyof AlimentoRepository,
>(repository: T, methods: readonly K[]): Pick<AlimentoRepository, K> {
  for (const method of methods) {
    if (typeof repository?.[method] !== 'function') {
      throw new TypeError(`O repositório de Alimento deve implementar ${String(method)}().`)
    }
  }
  return repository as unknown as Pick<AlimentoRepository, K>
}
