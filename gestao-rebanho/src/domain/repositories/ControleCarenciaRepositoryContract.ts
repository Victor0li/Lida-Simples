import type { ControleCarenciaDetalhado, ControleCarenciaProps } from '../entities/ControleCarencia.js'

export interface ControleCarenciaRepository {
  criar(carencia: Omit<ControleCarenciaProps, 'id'>): Promise<ControleCarenciaProps>
  listar(): Promise<ControleCarenciaDetalhado[]>
}

export function validateControleCarenciaRepositoryContract<
  T extends Partial<ControleCarenciaRepository>,
  K extends keyof ControleCarenciaRepository,
>(repository: T, methods: readonly K[]): Pick<ControleCarenciaRepository, K> {
  for (const method of methods) {
    if (typeof repository?.[method] !== 'function') {
      throw new TypeError(`O repositório de ControleCarencia deve implementar ${String(method)}().`)
    }
  }
  return repository as unknown as Pick<ControleCarenciaRepository, K>
}
