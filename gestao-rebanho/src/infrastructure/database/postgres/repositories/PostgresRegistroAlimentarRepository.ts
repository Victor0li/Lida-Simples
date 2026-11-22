import { Alimento } from '../../../../domain/entities/Alimento.js'
import { RegistroAlimentar } from '../../../../domain/entities/RegistroAlimentar.js'
import type { RegistroAlimentarRepository } from '../../../../domain/repositories/RegistroAlimentarRepositoryContract.js'
import type { QueryExecutor } from '../connection.js'

interface RegistroRow {
  id: number | string
  animal_id: number | string
  alimento_id: number | string
  data: string | Date
  quantidade: number | string
}

interface AlimentoRow {
  id: number | string
  propriedade_id: number | string
  nome: string
  unidade: string
  quantidade_disponivel: number | string
}

function paraDataIso(data: string | Date): string {
  if (typeof data === 'string') return data.slice(0, 10)
  return data.toISOString().slice(0, 10)
}

export class PostgresRegistroAlimentarRepository implements RegistroAlimentarRepository {
  private readonly pool: QueryExecutor

  constructor(pool: QueryExecutor) {
    this.pool = pool
  }

  async registrarConsumo(registro: RegistroAlimentar): Promise<RegistroAlimentar> {
    await this.pool.query(
      `UPDATE alimento
       SET quantidade_disponivel = quantidade_disponivel - $2
       WHERE id = $1`,
      [registro.alimentoId, registro.quantidade],
    )

    const result = await this.pool.query<RegistroRow>(
      `INSERT INTO registro_alimentar (animal_id, alimento_id, data, quantidade)
       VALUES ($1, $2, $3, $4)
       RETURNING id, animal_id, alimento_id, data, quantidade`,
      [registro.animalId, registro.alimentoId, registro.data, registro.quantidade],
    )
    const row = result.rows[0]
    return new RegistroAlimentar({
      id: row.id,
      animalId: row.animal_id,
      alimentoId: row.alimento_id,
      data: paraDataIso(row.data),
      quantidade: Number(row.quantidade),
    })
  }

  async buscarAnimalAtivoPorId(animalId: number): Promise<{ id: number } | null> {
    const result = await this.pool.query<{ id: number | string }>(
      `SELECT id FROM animal WHERE id = $1 AND status = 'ATIVO' LIMIT 1`,
      [animalId],
    )
    const row = result.rows[0]
    return row ? { id: Number(row.id) } : null
  }

  async buscarAlimentoPorId(alimentoId: number): Promise<Alimento | null> {
    const result = await this.pool.query<AlimentoRow>(
      `SELECT id, propriedade_id, nome, unidade, quantidade_disponivel
       FROM alimento
       WHERE id = $1 LIMIT 1`,
      [alimentoId],
    )
    const row = result.rows[0]
    return row
      ? new Alimento({
          id: row.id,
          propriedadeId: row.propriedade_id,
          nome: row.nome,
          unidade: row.unidade,
          quantidadeDisponivel: row.quantidade_disponivel,
        })
      : null
  }
}
