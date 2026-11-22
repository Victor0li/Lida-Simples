import { Alimento } from '../../../../domain/entities/Alimento.js'
import type { AlimentoRepository } from '../../../../domain/repositories/AlimentoRepositoryContract.js'
import type { PropriedadeResumo } from '../../../../domain/repositories/PropriedadeRepositoryContract.js'
import type { QueryExecutor } from '../connection.js'

interface AlimentoRow {
  id: number | string
  propriedade_id: number | string
  nome: string
  unidade: string
  quantidade_disponivel: number | string
}

function paraAlimento(linha: AlimentoRow): Alimento {
  return new Alimento({
    id: linha.id,
    propriedadeId: linha.propriedade_id,
    nome: linha.nome,
    unidade: linha.unidade,
    quantidadeDisponivel: linha.quantidade_disponivel,
  })
}

export class PostgresAlimentoRepository implements AlimentoRepository {
  private readonly pool: QueryExecutor

  constructor(pool: QueryExecutor) {
    this.pool = pool
  }

  async listar(): Promise<Alimento[]> {
    const result = await this.pool.query<AlimentoRow>(
      `SELECT id, propriedade_id, nome, unidade, quantidade_disponivel
       FROM alimento
       ORDER BY nome ASC, id ASC`,
    )
    return result.rows.map(paraAlimento)
  }

  async criar(alimento: Alimento): Promise<Alimento> {
    const result = await this.pool.query<AlimentoRow>(
      `INSERT INTO alimento (propriedade_id, nome, unidade, quantidade_disponivel)
       VALUES ($1, $2, $3, $4)
       RETURNING id, propriedade_id, nome, unidade, quantidade_disponivel`,
      [alimento.propriedadeId, alimento.nome, alimento.unidade, alimento.quantidadeDisponivel],
    )
    return paraAlimento(result.rows[0])
  }

  async buscarPorId(id: number): Promise<Alimento | null> {
    const result = await this.pool.query<AlimentoRow>(
      `SELECT id, propriedade_id, nome, unidade, quantidade_disponivel
       FROM alimento
       WHERE id = $1 LIMIT 1`,
      [id],
    )
    return result.rows[0] ? paraAlimento(result.rows[0]) : null
  }

  async atualizar(alimento: Alimento): Promise<Alimento | null> {
    const result = await this.pool.query<AlimentoRow>(
      `UPDATE alimento SET nome = $2, unidade = $3, quantidade_disponivel = $4
       WHERE id = $1
       RETURNING id, propriedade_id, nome, unidade, quantidade_disponivel`,
      [alimento.id, alimento.nome, alimento.unidade, alimento.quantidadeDisponivel],
    )
    return result.rows[0] ? paraAlimento(result.rows[0]) : null
  }

  async buscarPropriedadePorId(id: number): Promise<PropriedadeResumo | null> {
    const result = await this.pool.query<PropriedadeResumo>(
      'SELECT id, nome FROM propriedade WHERE id = $1 LIMIT 1',
      [id],
    )
    return result.rows[0] ?? null
  }
}
