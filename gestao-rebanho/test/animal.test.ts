import assert from 'node:assert/strict'
import { describe, test } from 'node:test'
import { CriarAnimal } from '../src/application/use-cases/animal/CriarAnimal.js'
import { ListarAnimal } from '../src/application/use-cases/animal/ListarAnimal.js'
import {
  Animal,
  type AnimalDetalhado,
  type HistoricoAnimalItem,
} from '../src/domain/entities/Animal.js'
import type { AnimalRepository } from '../src/domain/repositories/AnimalRepositoryContract.js'
import type {
  PropriedadeResumo,
} from '../src/domain/repositories/PropriedadeRepositoryContract.js'
import type { QueryExecutor } from '../src/infrastructure/database/postgres/connection.js'
import { PostgresAnimalRepository } from '../src/infrastructure/database/postgres/repositories/PostgresAnimalRepository.js'
import { filtrarAnimaisPorIdentificacao } from '../frontend/ts/rebanho-utils.js'

class InMemoryAnimalRepository implements AnimalRepository {
  animais: AnimalDetalhado[] = []
  propriedades: PropriedadeResumo[] = [
    { id: 1, nome: 'Fazenda Boa Vista' },
    { id: 2, nome: 'Sítio Norte' },
  ]

  async criar(animal: Animal): Promise<AnimalDetalhado> {
    const criado = new Animal({ ...animal, id: this.animais.length + 1 }) as AnimalDetalhado
    this.animais.push(criado)
    return criado
  }

  async listar(): Promise<AnimalDetalhado[]> {
    return this.animais
  }

  async buscarPorId(id: number): Promise<AnimalDetalhado | null> {
    return this.animais.find((animal) => animal.id === id) ?? null
  }

  async atualizar(animal: Animal): Promise<AnimalDetalhado | null> {
    const indice = this.animais.findIndex((item) => item.id === animal.id)
    if (indice === -1) return null
    const atualizado = new Animal({ ...animal }) as AnimalDetalhado
    this.animais[indice] = atualizado
    return atualizado
  }

  async listarHistorico(_animalId: number): Promise<HistoricoAnimalItem[]> {
    return []
  }

  async buscarPropriedadePorId(id: number): Promise<PropriedadeResumo | null> {
    return this.propriedades.find((item) => item.id === id) ?? null
  }

  async buscarPorIdentificacaoNaPropriedade(identificacao: string, propriedadeId: number): Promise<{ id: number } | null> {
    const encontrado = this.animais.find(
      (animal) => animal.propriedadeId === propriedadeId
        && animal.identificacao.toLowerCase() === identificacao.toLowerCase(),
    )
    return encontrado && encontrado.id !== null ? { id: encontrado.id } : null
  }
}

function dadosValidos(identificacao = 'Bovino 001') {
  return {
    propriedadeId: 1,
    identificacao,
    sexo: 'FEMEA',
    raca: 'Nelore',
  }
}

describe('Entidade e casos de uso de Animal', () => {
  test('cadastra um animal válido com status ATIVO', async () => {
    const animal = await new CriarAnimal(new InMemoryAnimalRepository()).executar(dadosValidos())
    assert.equal(animal.identificacao, 'Bovino 001')
    assert.equal(animal.sexo, 'FEMEA')
    assert.equal(animal.raca, 'Nelore')
    assert.equal(animal.status, 'ATIVO')
    assert.equal(animal.propriedadeId, 1)
  })

  test('rejeita sexo fora da lista permitida', async () => {
    await assert.rejects(
      new CriarAnimal(new InMemoryAnimalRepository()).executar({ ...dadosValidos(), sexo: 'OUTRO' }),
      /MACHO ou FEMEA/,
    )
  })

  test('rejeita status fora da lista permitida', () => {
    assert.throws(
      () => new Animal({ ...dadosValidos(), status: 'DESCONHECIDO' }),
      /ATIVO, VENDIDO ou MORTO/,
    )
  })

  test('não permite identificação duplicada na mesma propriedade', async () => {
    const repository = new InMemoryAnimalRepository()
    const useCase = new CriarAnimal(repository)
    await useCase.executar(dadosValidos())
    await assert.rejects(useCase.executar(dadosValidos()), /Já existe um animal/)
  })

  test('lista animais e filtra a busca por identificação', async () => {
    const repository = new InMemoryAnimalRepository()
    const criar = new CriarAnimal(repository)
    await criar.executar(dadosValidos('Bovino 001'))
    await criar.executar(dadosValidos('Ovelha 002'))
    const animais = await new ListarAnimal(repository).executar()
    assert.equal(animais.length, 2)
    assert.deepEqual(filtrarAnimaisPorIdentificacao(animais, 'ovelha').map((item) => item.identificacao), ['Ovelha 002'])
  })
})

describe('Adaptador PostgreSQL de Animal', () => {
  test('insere com parâmetros e todos os campos previstos', async () => {
    let consulta: { sql: string; parametros?: unknown[] } | undefined
    const pool: QueryExecutor = {
      async query<T>(sql: string, parametros?: unknown[]) {
        consulta = { sql, parametros }
        return {
          rows: [{
            id: 9,
            propriedade_id: 1,
            identificacao: 'Bovino 009',
            sexo: 'MACHO',
            raca: 'Nelore',
            status: 'ATIVO',
          }] as T[],
        }
      },
    }
    await new PostgresAnimalRepository(pool).criar(
      new Animal({ ...dadosValidos('Bovino 009'), sexo: 'MACHO', raca: 'Nelore' }),
    )
    assert.ok(consulta)
    assert.match(consulta.sql, /VALUES \(\$1, \$2, \$3, \$4, \$5\)/)
    assert.deepEqual(consulta.parametros, [1, 'Bovino 009', 'MACHO', 'Nelore', 'ATIVO'])
  })
})
