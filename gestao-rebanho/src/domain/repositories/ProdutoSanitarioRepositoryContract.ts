import type { ProdutoSanitario } from '../entities/ProdutoSanitario.js'

export interface ProdutoSanitarioRepository {
  listar(): Promise<ProdutoSanitario[]>
  criar(produto: ProdutoSanitario): Promise<ProdutoSanitario>
  buscarPorId(id: number): Promise<ProdutoSanitario | null>
}

export function validateProdutoSanitarioRepositoryContract<
  T extends Partial<ProdutoSanitarioRepository>,
  K extends keyof ProdutoSanitarioRepository,
>(repository: T, methods: readonly K[]): Pick<ProdutoSanitarioRepository, K> {
  for (const method of methods) {
    if (typeof repository?.[method] !== 'function') {
      throw new TypeError(`O repositório de ProdutoSanitario deve implementar ${String(method)}().`)
    }
  }
  return repository as unknown as Pick<ProdutoSanitarioRepository, K>
}
