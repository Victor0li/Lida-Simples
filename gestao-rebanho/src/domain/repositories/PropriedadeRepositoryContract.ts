export interface PropriedadeResumo {
  id: number
  nome: string
}

export interface PropriedadeRepository {
  listar(): Promise<PropriedadeResumo[]>
  buscarPorId(id: number): Promise<PropriedadeResumo | null>
}

const DEFAULT_METHODS: readonly (keyof PropriedadeRepository)[] = ['listar', 'buscarPorId']

export function validatePropriedadeRepositoryContract<
  T extends Partial<PropriedadeRepository>,
  K extends keyof PropriedadeRepository = keyof PropriedadeRepository,
>(repository: T, methods: readonly K[] = DEFAULT_METHODS as readonly K[]): Pick<PropriedadeRepository, K> {
  for (const method of methods) {
    if (typeof repository?.[method] !== 'function') {
      throw new TypeError(`O repositório de Propriedade deve implementar ${String(method)}().`)
    }
  }
  return repository as unknown as Pick<PropriedadeRepository, K>
}
