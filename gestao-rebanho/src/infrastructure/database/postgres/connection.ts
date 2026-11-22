import 'dotenv/config'
import pg from 'pg'

const { Pool } = pg

export interface QueryExecutor {
  query<T = Record<string, unknown>>(sql: string, params?: unknown[]): Promise<{ rows: T[] }>
}

function obterVariavelObrigatoria(nome: string): string {
  const valor = process.env[nome]

  if (!valor?.trim()) {
    throw new Error(`A variável de ambiente obrigatória ${nome} não foi informada.`)
  }

  return valor
}

const porta = Number(obterVariavelObrigatoria('DB_PORT'))

if (!Number.isInteger(porta) || porta <= 0 || porta > 65535) {
  throw new Error('A variável de ambiente DB_PORT deve conter uma porta válida.')
}

export const pool = new Pool({
  host: obterVariavelObrigatoria('DB_HOST'),
  port: porta,
  database: obterVariavelObrigatoria('DB_NAME'),
  user: obterVariavelObrigatoria('DB_USER'),
  password: obterVariavelObrigatoria('DB_PASSWORD'),
})

export async function closePool(): Promise<void> {
  await pool.end()
}
