import {
  Animal,
  ErroDeConflitoAnimal,
  type AnimalDetalhado,
  type HistoricoAnimalItem,
} from '../../../../domain/entities/Animal.js'
import { Propriedade } from '../../../../domain/entities/Propriedade.js'
import type { AnimalRepository } from '../../../../domain/repositories/AnimalRepositoryContract.js'
import type { PropriedadeResumo } from '../../../../domain/repositories/PropriedadeRepositoryContract.js'
import type { QueryExecutor } from '../connection.js'

interface AnimalRow {
  id: number | string
  propriedade_id: number | string
  identificacao: string
  sexo: string
  raca: string | null
  status: string
  propriedade_nome?: string | null
}

interface HistoricoRow {
  tipo: string
  data: string | Date
  informacao: string
}

function isPgUniqueViolation(erro: unknown): boolean {
  return typeof erro === 'object' && erro !== null && 'code' in erro && (erro as { code?: unknown }).code === '23505'
}

function paraAnimal(linha: AnimalRow): AnimalDetalhado {
  const animal = new Animal({
    id: linha.id,
    propriedadeId: linha.propriedade_id,
    identificacao: linha.identificacao,
    sexo: linha.sexo,
    raca: linha.raca,
    status: linha.status,
  })

  return {
    ...animal,
    propriedadeNome: linha.propriedade_nome ?? null,
  }
}

export class PostgresAnimalRepository implements AnimalRepository {
  constructor(private readonly pool: QueryExecutor) {}

  async criar(animal: Animal): Promise<AnimalDetalhado> {
    try {
      const result = await this.pool.query<AnimalRow>(
        `INSERT INTO animal
          (propriedade_id, identificacao, sexo, raca, status)
         VALUES ($1, $2, $3, $4, $5)
         RETURNING id, propriedade_id, identificacao, sexo, raca, status`,
        [
          animal.propriedadeId,
          animal.identificacao,
          animal.sexo,
          animal.raca,
          animal.status,
        ],
      )
      return paraAnimal(result.rows[0])
    } catch (erro) {
      if (isPgUniqueViolation(erro)) {
        throw new ErroDeConflitoAnimal('Já existe um animal com esta identificação na propriedade.')
      }
      throw erro
    }
  }

  async listar(): Promise<AnimalDetalhado[]> {
    const result = await this.pool.query<AnimalRow>(
      `SELECT a.id, a.propriedade_id, a.identificacao, a.sexo, a.raca, a.status,
              p.nome AS propriedade_nome
       FROM animal a
       JOIN propriedade p ON p.id = a.propriedade_id
       ORDER BY a.identificacao ASC, a.id ASC`,
    )
    return result.rows.map(paraAnimal)
  }

  async buscarPorId(id: number): Promise<AnimalDetalhado | null> {
    const result = await this.pool.query<AnimalRow>(
      `SELECT a.id, a.propriedade_id, a.identificacao, a.sexo, a.raca, a.status,
              p.nome AS propriedade_nome
       FROM animal a
       JOIN propriedade p ON p.id = a.propriedade_id
       WHERE a.id = $1 LIMIT 1`,
      [id],
    )
    return result.rows[0] ? paraAnimal(result.rows[0]) : null
  }

  async atualizar(animal: Animal): Promise<AnimalDetalhado | null> {
    try {
      const result = await this.pool.query<AnimalRow>(
        `UPDATE animal SET propriedade_id = $2, identificacao = $3, sexo = $4, raca = $5, status = $6
         WHERE id = $1
         RETURNING id, propriedade_id, identificacao, sexo, raca, status`,
        [
          animal.id,
          animal.propriedadeId,
          animal.identificacao,
          animal.sexo,
          animal.raca,
          animal.status,
        ],
      )
      return result.rows[0] ? paraAnimal(result.rows[0]) : null
    } catch (erro) {
      if (isPgUniqueViolation(erro)) {
        throw new ErroDeConflitoAnimal('Já existe um animal com esta identificação na propriedade.')
      }
      throw erro
    }
  }

  async listarHistorico(animalId: number): Promise<HistoricoAnimalItem[]> {
    const result = await this.pool.query<HistoricoRow>(
      `SELECT tipo, data, informacao FROM (
         SELECT 'PESAGEM' AS tipo, data, CONCAT(peso_kg, ' kg') AS informacao, id FROM pesagem WHERE animal_id = $1
         UNION ALL
         SELECT COALESCE(NULLIF(tipo, ''), 'MANEJO'), data,
                COALESCE(NULLIF(descricao, ''), ps.nome, 'Manejo registrado'), m.id
         FROM manejo m LEFT JOIN produto_sanitario ps ON ps.id = m.produto_sanitario_id WHERE m.animal_id = $1
         UNION ALL
         SELECT 'ALIMENTACAO', ra.data, CONCAT(a.nome, ' · ', ra.quantidade, ' ', a.unidade), ra.id
         FROM registro_alimentar ra JOIN alimento a ON a.id = ra.alimento_id WHERE ra.animal_id = $1
       ) historico ORDER BY data DESC, id DESC`,
      [animalId],
    )
    return result.rows.map((item) => ({
      tipo: item.tipo,
      data: String(item.data).slice(0, 10),
      informacao: item.informacao,
    }))
  }

  async buscarPorIdentificacaoNaPropriedade(identificacao: string, propriedadeId: number): Promise<{ id: number } | null> {
    const result = await this.pool.query<{ id: number }>(
      `SELECT id
       FROM animal
       WHERE propriedade_id = $1 AND LOWER(identificacao) = LOWER($2)
       LIMIT 1`,
      [propriedadeId, identificacao],
    )
    return result.rows[0] ?? null
  }

  async buscarPropriedadePorId(id: number): Promise<PropriedadeResumo | null> {
    const result = await this.pool.query<{ id: number | string; nome: string }>(
      'SELECT id, nome FROM propriedade WHERE id = $1 LIMIT 1',
      [id],
    )
    if (!result.rows[0]) return null
    const propriedade = new Propriedade(result.rows[0])
    return { id: propriedade.id!, nome: propriedade.nome }
  }
}
