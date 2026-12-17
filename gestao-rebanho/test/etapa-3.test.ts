import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { describe, test } from 'node:test'
import { AtualizarAnimal } from '../src/application/use-cases/animal/AtualizarAnimal.js'
import { BuscarAnimal } from '../src/application/use-cases/animal/BuscarAnimal.js'
import { Animal, type AnimalDetalhado, type HistoricoAnimalItem } from '../src/domain/entities/Animal.js'
import type { AnimalRepository } from '../src/domain/repositories/AnimalRepositoryContract.js'
import type { PropriedadeResumo } from '../src/domain/repositories/PropriedadeRepositoryContract.js'

class AnimaisMemoria implements AnimalRepository {
  propriedades: PropriedadeResumo[] = [{ id: 1, nome: 'Fazenda' }, { id: 2, nome: 'Sítio' }]
  animais: AnimalDetalhado[] = [
    new Animal({
      id: 1,
      propriedadeId: 1,
      identificacao: 'Bovino 001',
      sexo: 'MACHO',
      raca: 'Nelore',
      status: 'ATIVO',
    }) as AnimalDetalhado,
  ]

  async criar(animal: Animal): Promise<AnimalDetalhado> {
    return animal as AnimalDetalhado
  }

  async listar(): Promise<AnimalDetalhado[]> {
    return this.animais
  }

  async buscarPorId(id: number): Promise<AnimalDetalhado | null> {
    return this.animais.find((a) => a.id === id) ?? null
  }

  async atualizar(animal: Animal): Promise<AnimalDetalhado | null> {
    this.animais[this.animais.findIndex((a) => a.id === animal.id)] = animal as AnimalDetalhado
    return animal as AnimalDetalhado
  }

  async listarHistorico(_animalId: number): Promise<HistoricoAnimalItem[]> {
    return []
  }

  async buscarPorIdentificacaoNaPropriedade(nome: string, propriedadeId: number): Promise<{ id: number } | null> {
    const encontrado = this.animais.find(
      (a) => a.propriedadeId === propriedadeId && a.identificacao.toLowerCase() === nome.toLowerCase(),
    )
    return encontrado && encontrado.id !== null ? { id: encontrado.id } : null
  }

  async buscarPropriedadePorId(id: number): Promise<PropriedadeResumo | null> {
    return this.propriedades.find((p) => p.id === id) ?? null
  }
}

describe('Edição e consulta de Animal', () => {
  test('busca e atualiza preservando status quando não informado', async () => {
    const repository = new AnimaisMemoria()
    const atualizado = await new AtualizarAnimal(repository).executar(1, {
      propriedadeId: 1,
      identificacao: 'Bovino 001 editado',
      sexo: 'MACHO',
      raca: 'Nelore',
    })
    assert.ok(atualizado)
    assert.equal(atualizado.status, 'ATIVO')
    assert.equal((await new BuscarAnimal(repository).executar(1)).identificacao, 'Bovino 001 editado')
  })

  test('permite atualizar status para VENDIDO ou MORTO', async () => {
    const repository = new AnimaisMemoria()
    const atualizado = await new AtualizarAnimal(repository).executar(1, {
      propriedadeId: 1,
      identificacao: 'Bovino 001',
      sexo: 'MACHO',
      raca: 'Nelore',
      status: 'VENDIDO',
    })
    assert.ok(atualizado)
    assert.equal(atualizado.status, 'VENDIDO')
  })
})

test('retornos visíveis apontam para páginas com ponto de partida válido', async () => {
  const [pesagens, animal] = await Promise.all([
    readFile(new URL('../frontend/pages/pesagens.html', import.meta.url), 'utf8'),
    readFile(new URL('../frontend/ts/cadastrar-animal.ts', import.meta.url), 'utf8'),
  ])
  assert.match(pesagens, /id="voltar-pesagem" href="\/"/)
  assert.match(animal, /detalhes-animal\.html\?id=/)
})
