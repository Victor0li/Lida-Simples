import type { ProdutoSanitario } from '../entities/ProdutoSanitario.js'

export interface ProdutoSanitarioRepository {
  listar(): Promise<ProdutoSanitario[]>
  criar(produto: ProdutoSanitario): Promise<ProdutoSanitario>
  buscarPorId(id: number): Promise<ProdutoSanitario | null>
}
