import { Manejo } from '../../../../domain/entities/Manejo.js'
import type { ManejoRepository } from '../../../../domain/repositories/ManejoRepositoryContract.js'
import type { QueryExecutor } from '../connection.js'

interface ManejoRow {
  id: number | string
  animal_id: number | string
  produto_sanitario_id: number | string | null
  data: string | Date
  tipo: string
  descricao: string | null
}

function paraDataIso(data: string | Date): string {
  if (typeof data === 'string') return data.slice(0, 10)
  return data.toISOString().slice(0, 10)
}

function paraManejo(linha: ManejoRow): Manejo {
  return new Manejo({
    id: linha.id,
    animalId: linha.animal_id,
    produtoSanitarioId: linha.produto_sanitario_id,
    data: paraDataIso(linha.data),
    tipo: linha.tipo,
    descricao: linha.descricao,
  })
}

export class PostgresManejoRepository implements ManejoRepository {
  private readonly pool: QueryExecutor

  constructor(pool: QueryExecutor) {
    this.pool = pool
  }

  async criar(manejo: Manejo): Promise<Manejo> {
    const result = await this.pool.query<ManejoRow>(
      `INSERT INTO manejo (animal_id, produto_sanitario_id, data, tipo, descricao)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, animal_id, produto_sanitario_id, data, tipo, descricao`,
      [manejo.animalId, manejo.produtoSanitarioId, manejo.data, manejo.tipo, manejo.descricao],
    )
    return paraManejo(result.rows[0])
  }

  async buscarAnimalAtivoPorId(animalId: number): Promise<{ id: number } | null> {
    const result = await this.pool.query<{ id: number | string }>(
      `SELECT id FROM animal WHERE id = $1 AND status = 'ATIVO' LIMIT 1`,
      [animalId],
    )
    const row = result.rows[0]
    return row ? { id: Number(row.id) } : null
  }

  async marcarAnimalComoMorto(animalId: number): Promise<void> {
    await this.pool.query(`UPDATE animal SET status = 'MORTO' WHERE id = $1`, [animalId])
  }
}
