import assert from 'node:assert/strict'
import type { Server } from 'node:http'
import type { AddressInfo } from 'node:net'
import { after, before, describe, test } from 'node:test'
import { CriarAnimal } from '../src/application/use-cases/animal/CriarAnimal.js'
import { ListarAnimal } from '../src/application/use-cases/animal/ListarAnimal.js'
import { ListarPropriedade } from '../src/application/use-cases/propriedade/ListarPropriedade.js'
import { Animal, type AnimalDetalhado } from '../src/domain/entities/Animal.js'
import type { AnimalRepository } from '../src/domain/repositories/AnimalRepositoryContract.js'
import type { PropriedadeRepository, PropriedadeResumo } from '../src/domain/repositories/PropriedadeRepositoryContract.js'
import type { QueryExecutor } from '../src/infrastructure/database/postgres/connection.js'
import { PostgresAnimalRepository } from '../src/infrastructure/database/postgres/repositories/PostgresAnimalRepository.js'
import { AnimalController } from '../src/infrastructure/http/controllers/AnimalController.js'
import { PropriedadeController } from '../src/infrastructure/http/controllers/PropriedadeController.js'
import { createApplication } from '../src/main/index.js'
import { filtrarAnimaisPorIdentificacao } from '../frontend/ts/rebanho-utils.js'

class InMemoryAnimalRepository implements Partial<AnimalRepository> {
  animais: Animal[] = []
  propriedades: PropriedadeResumo[] = [
    { id: 1, nome: 'Fazenda Boa Vista' },
    { id: 2, nome: 'Sítio Norte' },
  ]

  async criar(animal: Animal): Promise<AnimalDetalhado> {
    const criado = new Animal({ ...animal, id: this.animais.length + 1 })
    this.animais.push(criado)
    return criado
  }

  async listar(): Promise<AnimalDetalhado[]> {
    return this.animais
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

class InMemoryPropriedadeRepository implements PropriedadeRepository {
  private readonly animalRepository: InMemoryAnimalRepository

  constructor(animalRepository: InMemoryAnimalRepository) {
    this.animalRepository = animalRepository
  }

  async listar(): Promise<PropriedadeResumo[]> {
    return this.animalRepository.propriedades
  }

  async buscarPorId(id: number): Promise<PropriedadeResumo | null> {
    return this.animalRepository.propriedades.find((item) => item.id === id) ?? null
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

describe('API e páginas do Rebanho', () => {
  const repository = new InMemoryAnimalRepository()
  const propriedades = new InMemoryPropriedadeRepository(repository)
  const app = createApplication({
    animalController: new AnimalController(new CriarAnimal(repository), new ListarAnimal(repository)),
    propriedadeController: new PropriedadeController(new ListarPropriedade(propriedades)),
  })
  let servidor: Server
  let endereco: string

  before(async () => {
    servidor = app.listen(0)
    await new Promise<void>((resolve) => servidor.once('listening', () => resolve()))
    const address = servidor.address() as AddressInfo
    endereco = `http://127.0.0.1:${address.port}`
  })

  after(async () => {
    await new Promise<void>((resolve, reject) => servidor.close((erro) => (erro ? reject(erro) : resolve())))
  })

  test('consulta propriedades', async () => {
    const propriedadesResp = await fetch(`${endereco}/api/propriedades`)
    assert.equal(propriedadesResp.status, 200)
    assert.equal((await propriedadesResp.json() as PropriedadeResumo[]).length, 2)
  })

  test('cadastra e lista um animal via HTTP', async () => {
    const cadastro = await fetch(`${endereco}/api/animais`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(dadosValidos('Bovino API')),
    })
    const listagem = await fetch(`${endereco}/api/animais`)
    assert.equal(cadastro.status, 201)
    assert.ok((await listagem.json() as AnimalDetalhado[]).some((animal) => animal.identificacao === 'Bovino API'))
  })

  test('retorna 409 para identificação duplicada', async () => {
    const resposta = await fetch(`${endereco}/api/animais`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(dadosValidos('Bovino API')),
    })
    assert.equal(resposta.status, 409)
  })

  test('entrega tela inicial, rebanho e cadastro com seus scripts', async () => {
    for (const caminho of ['/', '/pages/animais.html', '/pages/cadastrar-animal.html']) {
      const resposta = await fetch(`${endereco}${caminho}`)
      assert.equal(resposta.status, 200)
      assert.match(await resposta.text(), /lida/)
    }
    const script = await (await fetch(`${endereco}/js/cadastrar-animal.js`)).text()
    assert.match(script, /botaoSalvar\.disabled = true/)
    assert.match(script, /detalhes-animal\.html\?id=/)
  })
})
