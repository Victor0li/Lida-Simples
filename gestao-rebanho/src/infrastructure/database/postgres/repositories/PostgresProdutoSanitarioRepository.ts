import { ProdutoSanitario } from '../../../../domain/entities/ProdutoSanitario.js'
import type { ProdutoSanitarioRepository } from '../../../../domain/repositories/ProdutoSanitarioRepositoryContract.js'
import type { QueryExecutor } from '../connection.js'

interface ProdutoSanitarioRow {
  id: number | string
  nome: string
  fabricante: string | null
  carencia_dias: number | string
}

function paraProduto(linha: ProdutoSanitarioRow): ProdutoSanitario {
  return new ProdutoSanitario({
    id: linha.id,
    nome: linha.nome,
    fabricante: linha.fabricante,
    carenciaDias: linha.carencia_dias,
  })
}

export class PostgresProdutoSanitarioRepository implements ProdutoSanitarioRepository {
  private readonly pool: QueryExecutor

  constructor(pool: QueryExecutor) {
    this.pool = pool
  }

  async listar(): Promise<ProdutoSanitario[]> {
    const result = await this.pool.query<ProdutoSanitarioRow>(
      `SELECT id, nome, fabricante, carencia_dias
       FROM produto_sanitario
       ORDER BY nome ASC, id ASC`,
    )
    return result.rows.map(paraProduto)
  }

  async criar(produto: ProdutoSanitario): Promise<ProdutoSanitario> {
    const result = await this.pool.query<ProdutoSanitarioRow>(
      `INSERT INTO produto_sanitario (nome, fabricante, carencia_dias)
       VALUES ($1, $2, $3)
       RETURNING id, nome, fabricante, carencia_dias`,
      [produto.nome, produto.fabricante, produto.carenciaDias],
    )
    return paraProduto(result.rows[0])
  }

  async buscarPorId(id: number): Promise<ProdutoSanitario | null> {
    const result = await this.pool.query<ProdutoSanitarioRow>(
      `SELECT id, nome, fabricante, carencia_dias
       FROM produto_sanitario
       WHERE id = $1 LIMIT 1`,
      [id],
    )
    return result.rows[0] ? paraProduto(result.rows[0]) : null
  }
}
