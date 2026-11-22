import assert from 'node:assert/strict'
import type { Server } from 'node:http'
import type { AddressInfo } from 'node:net'
import { after, before, describe, test } from 'node:test'
import { CriarPesagem } from '../src/application/use-cases/pesagem/CriarPesagem.js'
import { ListarPesagem } from '../src/application/use-cases/pesagem/ListarPesagem.js'
import { Pesagem, type PesagemComVariacao } from '../src/domain/entities/Pesagem.js'
import type { AnimalAtivoResumo, PesagemRepository } from '../src/domain/repositories/PesagemRepositoryContract.js'
import { PesagemController } from '../src/infrastructure/http/controllers/PesagemController.js'
import { createApplication } from '../src/main/index.js'

interface AnimalMemoria {
  id: number
  identificacao: string
  status: string
}

class InMemoryPesagemRepository implements PesagemRepository {
  animais: AnimalMemoria[] = [{ id: 1, identificacao: 'Boi 001', status: 'ATIVO' }]
  pesagens: Pesagem[] = []

  async criar(pesagem: Pesagem): Promise<Pesagem> {
    const criada = new Pesagem({ ...pesagem, id: this.pesagens.length + 1 })
    this.pesagens.push(criada)
    return criada
  }

  async listarPorAnimal(animalId: number): Promise<Pesagem[]> {
    return this.pesagens
      .filter((pesagem) => pesagem.animalId === animalId)
      .sort((a, b) => a.data.localeCompare(b.data) || (a.id ?? 0) - (b.id ?? 0))
  }

  async buscarAnimalAtivoPorId(animalId: number): Promise<AnimalAtivoResumo | null> {
    return this.animais.find((animal) => animal.id === animalId && animal.status === 'ATIVO') ?? null
  }

  async listarAnimaisAtivos(): Promise<AnimalAtivoResumo[]> {
    return this.animais
      .filter((animal) => animal.status === 'ATIVO')
      .map(({ id, identificacao }) => ({ id, identificacao }))
  }
}

describe('Casos de uso de Pesagem', () => {
  test('cadastra uma pesagem válida', async () => {
    const repository = new InMemoryPesagemRepository()
    const useCase = new CriarPesagem(repository)

    const pesagem = await useCase.executar({ animalId: 1, data: '2026-11-14', pesoKg: 350.5 })

    assert.equal(pesagem.id, 1)
    assert.equal(pesagem.pesoKg, 350.5)
  })

  test('rejeita peso igual ou inferior a zero', async () => {
    const useCase = new CriarPesagem(new InMemoryPesagemRepository())
    await assert.rejects(
      useCase.executar({ animalId: 1, data: '2026-11-14', pesoKg: 0 }),
      /peso deve ser maior que zero/i,
    )
  })

  test('rejeita animal inexistente ou inativo', async () => {
    const repository = new InMemoryPesagemRepository()
    repository.animais[0].status = 'INATIVO'
    const useCase = new CriarPesagem(repository)

    await assert.rejects(
      useCase.executar({ animalId: 1, data: '2026-11-14', pesoKg: 350.5 }),
      /não existe ou não está ativo/i,
    )
  })

  test('lista em ordem cronológica e calcula a variação', async () => {
    const repository = new InMemoryPesagemRepository()
    repository.pesagens = [
      new Pesagem({ id: 2, animalId: 1, data: '2026-11-14', pesoKg: 350 }),
      new Pesagem({ id: 1, animalId: 1, data: '2026-10-14', pesoKg: 320 }),
    ]

    const result = await new ListarPesagem(repository).executar(1)

    assert.deepEqual(result.map((item) => item.data), ['2026-10-14', '2026-11-14'])
    assert.equal(result[0].variacaoKg, null)
    assert.equal(result[1].variacaoKg, 30)
  })
})

describe('API e formulário de Pesagem', () => {
  const repository = new InMemoryPesagemRepository()
  const controller = new PesagemController(
    new CriarPesagem(repository),
    new ListarPesagem(repository),
  )
  const app = createApplication({ pesagemController: controller })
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

  test('consulta somente animais ativos', async () => {
    repository.animais.push({ id: 2, identificacao: 'Boi 002', status: 'INATIVO' })
    const resposta = await fetch(`${endereco}/api/animais`)

    assert.equal(resposta.status, 200)
    assert.deepEqual(await resposta.json(), [{ id: 1, identificacao: 'Boi 001' }])
  })

  test('registra via HTTP e consulta o histórico', async () => {
    const cadastro = await fetch(`${endereco}/api/pesagens`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ animalId: 1, data: '2026-11-14', pesoKg: 350.5 }),
    })

    assert.equal(cadastro.status, 201)

    const historico = await fetch(`${endereco}/api/animais/1/pesagens`)
    const dados = await historico.json() as PesagemComVariacao[]
    assert.equal(historico.status, 200)
    assert.equal(dados.at(-1)?.pesoKg, 350.5)
  })

  test('converte erro de validação em HTTP 400', async () => {
    const resposta = await fetch(`${endereco}/api/pesagens`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ animalId: 1, data: '2026-11-14', pesoKg: -1 }),
    })

    assert.equal(resposta.status, 400)
    assert.match((await resposta.json() as { mensagem: string }).mensagem, /maior que zero/i)
  })

  test('entrega o formulário e o JavaScript que chama a API', async () => {
    const pagina = await fetch(`${endereco}/pages/pesagens.html`)
    const html = await pagina.text()
    const script = await fetch(`${endereco}/js/pesagens.js`)
    const javascript = await script.text()

    assert.equal(pagina.status, 200)
    assert.match(html, /id="formulario-pesagem"/)
    assert.match(javascript, /import \{ requisitar \} from '\.\/api\.js'/)
    assert.match(javascript, /\/api\/pesagens/)
  })
})
