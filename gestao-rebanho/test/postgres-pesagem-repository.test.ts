import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Pesagem } from '../src/domain/entities/Pesagem.js'
import type { QueryExecutor } from '../src/infrastructure/database/postgres/connection.js'
import { PostgresPesagemRepository } from '../src/infrastructure/database/postgres/repositories/PostgresPesagemRepository.js'

test('o adaptador PostgreSQL insere com parâmetros e converte o retorno', async () => {
  const chamadas: { sql: string; parametros?: unknown[] }[] = []
  const pool: QueryExecutor = {
    async query<T>(sql: string, parametros?: unknown[]) {
      chamadas.push({ sql, parametros })
      return {
        rows: [{ id: 9, animal_id: 1, data: '2026-11-14', peso_kg: '350.50' }] as T[],
      }
    },
  }
  const repository = new PostgresPesagemRepository(pool)

  const criada = await repository.criar(
    new Pesagem({ animalId: 1, data: '2026-11-14', pesoKg: 350.5 }),
  )

  assert.match(chamadas[0].sql, /VALUES \(\$1, \$2, \$3\)/)
  assert.deepEqual(chamadas[0].parametros, [1, '2026-11-14', 350.5])
  assert.deepEqual(criada, new Pesagem({ id: 9, animalId: 1, data: '2026-11-14', pesoKg: 350.5 }))
})

test('o adaptador PostgreSQL ordena o histórico no próprio SQL', async () => {
  let consulta: { sql: string; parametros?: unknown[] } | undefined
  const pool: QueryExecutor = {
    async query<T>(sql: string, parametros?: unknown[]) {
      consulta = { sql, parametros }
      return { rows: [] as T[] }
    },
  }

  await new PostgresPesagemRepository(pool).listarPorAnimal(7)

  assert.ok(consulta)
  assert.match(consulta.sql, /ORDER BY data ASC, id ASC/)
  assert.deepEqual(consulta.parametros, [7])
})
