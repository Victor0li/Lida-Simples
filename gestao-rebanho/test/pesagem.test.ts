import assert from 'node:assert/strict'
import { describe, test } from 'node:test'
import { CriarPesagem } from '../src/application/use-cases/pesagem/CriarPesagem.js'
import { ListarPesagem } from '../src/application/use-cases/pesagem/ListarPesagem.js'
import { Pesagem } from '../src/domain/entities/Pesagem.js'
import type { PesagemRepository } from '../src/domain/repositories/PesagemRepositoryContract.js'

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

  async buscarAnimalAtivoPorId(animalId: number): Promise<{ id: number } | null> {
    return this.animais.find((animal) => animal.id === animalId && animal.status === 'ATIVO') ?? null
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
