import type {
  PropriedadeRepository,
  PropriedadeResumo,
} from '../../../../domain/repositories/PropriedadeRepositoryContract.js'
import type { QueryExecutor } from '../connection.js'

interface PropriedadeRow {
  id: number | string
  nome: string
}

export class PostgresPropriedadeRepository implements PropriedadeRepository {
  private readonly pool: QueryExecutor

  constructor(pool: QueryExecutor) {
    this.pool = pool
  }

  async listar(): Promise<PropriedadeResumo[]> {
    const result = await this.pool.query<PropriedadeRow>(
      'SELECT id, nome FROM propriedade ORDER BY nome ASC, id ASC',
    )
    return result.rows.map((item) => ({ id: Number(item.id), nome: item.nome }))
  }

  async buscarPorId(id: number): Promise<PropriedadeResumo | null> {
    const result = await this.pool.query<PropriedadeRow>(
      'SELECT id, nome FROM propriedade WHERE id = $1 LIMIT 1',
      [id],
    )
    const row = result.rows[0]
    return row ? { id: Number(row.id), nome: row.nome } : null
  }
}
