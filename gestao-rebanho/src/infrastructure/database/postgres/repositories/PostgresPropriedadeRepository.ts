import type { Propriedade } from '../../../../domain/entities/Propriedade.js'
import type {
  PropriedadeRepository,
  PropriedadeResumo,
} from '../../../../domain/repositories/PropriedadeRepositoryContract.js'
import type { QueryExecutor } from '../connection.js'

interface PropriedadeRow {
  id: number | string
  nome: string
}

function paraPropriedadeResumo(row: PropriedadeRow): PropriedadeResumo {
  return { id: Number(row.id), nome: row.nome }
}

export class PostgresPropriedadeRepository implements PropriedadeRepository {
  constructor(private readonly pool: QueryExecutor) {}

  async criar(propriedade: Propriedade): Promise<PropriedadeResumo> {
    const result = await this.pool.query<PropriedadeRow>(
      'INSERT INTO propriedade (nome) VALUES ($1) RETURNING id, nome',
      [propriedade.nome],
    )
    return paraPropriedadeResumo(result.rows[0])
  }

  async listar(): Promise<PropriedadeResumo[]> {
    const result = await this.pool.query<PropriedadeRow>(
      'SELECT id, nome FROM propriedade ORDER BY nome ASC, id ASC',
    )
    return result.rows.map(paraPropriedadeResumo)
  }

  async buscarPorId(id: number): Promise<PropriedadeResumo | null> {
    const result = await this.pool.query<PropriedadeRow>(
      'SELECT id, nome FROM propriedade WHERE id = $1 LIMIT 1',
      [id],
    )
    return result.rows[0] ? paraPropriedadeResumo(result.rows[0]) : null
  }

  async atualizar(propriedade: Propriedade): Promise<PropriedadeResumo | null> {
    const result = await this.pool.query<PropriedadeRow>(
      'UPDATE propriedade SET nome = $2 WHERE id = $1 RETURNING id, nome',
      [propriedade.id, propriedade.nome],
    )
    return result.rows[0] ? paraPropriedadeResumo(result.rows[0]) : null
  }

  async excluir(id: number): Promise<boolean> {
    const result = await this.pool.query<{ id: number | string }>(
      'DELETE FROM propriedade WHERE id = $1 RETURNING id',
      [id],
    )
    return result.rows.length > 0
  }
}
