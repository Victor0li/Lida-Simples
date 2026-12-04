import { Pesagem } from '../../../../domain/entities/Pesagem.js'
import type { PesagemRepository } from '../../../../domain/repositories/PesagemRepositoryContract.js'
import type { QueryExecutor } from '../connection.js'

interface PesagemRow {
  id: number | string
  animal_id: number | string
  data: string | Date
  peso_kg: number | string
}

function paraDataIso(data: string | Date): string {
  if (typeof data === 'string') return data.slice(0, 10)
  return data.toISOString().slice(0, 10)
}

function paraPesagem(linha: PesagemRow): Pesagem {
  return new Pesagem({
    id: linha.id,
    animalId: linha.animal_id,
    data: paraDataIso(linha.data),
    pesoKg: Number(linha.peso_kg),
  })
}

export class PostgresPesagemRepository implements PesagemRepository {
  constructor(private readonly pool: QueryExecutor) {}

  async criar(pesagem: Pesagem): Promise<Pesagem> {
    const result = await this.pool.query<PesagemRow>(
      `INSERT INTO pesagem (animal_id, data, peso_kg)
       VALUES ($1, $2, $3)
       RETURNING id, animal_id, data, peso_kg`,
      [pesagem.animalId, pesagem.data, pesagem.pesoKg],
    )

    return paraPesagem(result.rows[0])
  }

  async listarPorAnimal(animalId: number): Promise<Pesagem[]> {
    const result = await this.pool.query<PesagemRow>(
      `SELECT id, animal_id, data, peso_kg
       FROM pesagem
       WHERE animal_id = $1
       ORDER BY data ASC, id ASC`,
      [animalId],
    )

    return result.rows.map(paraPesagem)
  }

  async buscarAnimalAtivoPorId(animalId: number): Promise<{ id: number } | null> {
    const result = await this.pool.query<{ id: number | string }>(
      `SELECT id
       FROM animal
       WHERE id = $1 AND status = 'ATIVO'
       LIMIT 1`,
      [animalId],
    )

    const row = result.rows[0]
    return row ? { id: Number(row.id) } : null
  }
}
