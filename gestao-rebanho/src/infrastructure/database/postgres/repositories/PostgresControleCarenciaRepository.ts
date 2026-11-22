import {
  calcularStatusCarencia,
  type ControleCarenciaDetalhado,
  type ControleCarenciaProps,
} from '../../../../domain/entities/ControleCarencia.js'
import type { ControleCarenciaRepository } from '../../../../domain/repositories/ControleCarenciaRepositoryContract.js'
import type { QueryExecutor } from '../connection.js'

interface CarenciaRow {
  id: number | string
  animal_id: number | string
  produto_sanitario_id: number | string
  manejo_id: number | string
  data_inicio: string | Date
  data_fim: string | Date
  status: string
  animal_identificacao?: string
  produto_nome?: string
}

function paraDataIso(data: string | Date): string {
  if (typeof data === 'string') return data.slice(0, 10)
  return data.toISOString().slice(0, 10)
}

export class PostgresControleCarenciaRepository implements ControleCarenciaRepository {
  private readonly pool: QueryExecutor

  constructor(pool: QueryExecutor) {
    this.pool = pool
  }

  async criar(carencia: Omit<ControleCarenciaProps, 'id'>): Promise<ControleCarenciaProps> {
    const result = await this.pool.query<CarenciaRow>(
      `INSERT INTO controle_carencia
        (animal_id, produto_sanitario_id, manejo_id, data_inicio, data_fim, status)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id, animal_id, produto_sanitario_id, manejo_id, data_inicio, data_fim, status`,
      [
        carencia.animalId,
        carencia.produtoSanitarioId,
        carencia.manejoId,
        carencia.dataInicio,
        carencia.dataFim,
        carencia.status,
      ],
    )
    const row = result.rows[0]
    const dataFim = paraDataIso(row.data_fim)
    return {
      id: Number(row.id),
      animalId: Number(row.animal_id),
      produtoSanitarioId: Number(row.produto_sanitario_id),
      manejoId: Number(row.manejo_id),
      dataInicio: paraDataIso(row.data_inicio),
      dataFim,
      status: calcularStatusCarencia(dataFim),
    }
  }

  async listar(): Promise<ControleCarenciaDetalhado[]> {
    const result = await this.pool.query<CarenciaRow>(
      `SELECT cc.id, cc.animal_id, cc.produto_sanitario_id, cc.manejo_id,
              cc.data_inicio, cc.data_fim, cc.status,
              a.identificacao AS animal_identificacao,
              ps.nome AS produto_nome
       FROM controle_carencia cc
       JOIN animal a ON a.id = cc.animal_id
       JOIN produto_sanitario ps ON ps.id = cc.produto_sanitario_id
       ORDER BY cc.data_fim ASC, cc.id ASC`,
    )
    return result.rows.map((row) => {
      const dataFim = paraDataIso(row.data_fim)
      return {
        id: Number(row.id),
        animalId: Number(row.animal_id),
        produtoSanitarioId: Number(row.produto_sanitario_id),
        manejoId: Number(row.manejo_id),
        dataInicio: paraDataIso(row.data_inicio),
        dataFim,
        status: calcularStatusCarencia(dataFim),
        animalIdentificacao: row.animal_identificacao ?? '',
        produtoNome: row.produto_nome ?? '',
      }
    })
  }
}
