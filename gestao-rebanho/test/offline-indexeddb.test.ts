import 'fake-indexeddb/auto'
import assert from 'node:assert/strict'
import { beforeEach, describe, test } from 'node:test'
import { apagarBancoLocal, executarTransacao } from '../src/infrastructure/indexeddb/database.js'
import { processarRequisicaoLocal } from '../src/infrastructure/indexeddb/OfflineLidaApi.js'
import { requisitar, type AlimentoDTO, type AnimalDTO, type ControleCarenciaDTO, type HistoricoAnimalDTO, type PesagemDTO, type PropriedadeDTO } from '../frontend/ts/api.js'

interface Resposta {
  status: number
  body?: unknown
}

async function chamar(
  url: string,
  method = 'GET',
  body?: unknown,
): Promise<Resposta> {
  const opcoes: RequestInit = { method }
  if (body !== undefined) {
    opcoes.headers = { 'Content-Type': 'application/json' }
    opcoes.body = JSON.stringify(body)
  }
  return processarRequisicaoLocal(url, opcoes)
}

async function criarPropriedade(nome = 'Fazenda Boa Vista'): Promise<PropriedadeDTO> {
  const resposta = await chamar('/api/propriedades', 'POST', { nome })
  assert.equal(resposta.status, 201)
  return resposta.body as PropriedadeDTO
}

async function criarAnimal(propriedadeId: number, identificacao = 'Bovino 001'): Promise<AnimalDTO> {
  const resposta = await chamar('/api/animais', 'POST', {
    propriedadeId,
    identificacao,
    sexo: 'FEMEA',
    raca: 'Nelore',
  })
  assert.equal(resposta.status, 201)
  return resposta.body as AnimalDTO
}

async function criarAlimento(propriedadeId: number, nome = 'Ração de engorda'): Promise<AlimentoDTO> {
  const resposta = await chamar('/api/alimentos', 'POST', {
    propriedadeId,
    nome,
    unidade: 'KG',
    quantidadeDisponivel: 100,
  })
  assert.equal(resposta.status, 201)
  return resposta.body as AlimentoDTO
}

beforeEach(async () => {
  await apagarBancoLocal()
})

describe('API local com IndexedDB: propriedades e animais', () => {
  test('cadastra, lista, busca, edita e exclui propriedades sem vínculos', async () => {
    assert.deepEqual((await chamar('/api/propriedades')).body, [])

    const primeira = await criarPropriedade('Sítio Norte')
    const segunda = await criarPropriedade('Fazenda Boa Vista')

    const listagem = await chamar('/api/propriedades')
    assert.equal(listagem.status, 200)
    assert.deepEqual(listagem.body, [segunda, primeira])

    const busca = await chamar(`/api/propriedades/${primeira.id}`)
    assert.equal(busca.status, 200)
    assert.deepEqual(busca.body, primeira)

    const edicao = await chamar(`/api/propriedades/${primeira.id}`, 'PUT', { nome: 'Sítio Norte Renovado' })
    assert.equal(edicao.status, 200)
    assert.deepEqual(edicao.body, { id: primeira.id, nome: 'Sítio Norte Renovado' })

    const exclusao = await chamar(`/api/propriedades/${primeira.id}`, 'DELETE')
    assert.equal(exclusao.status, 204)
    assert.equal((await chamar(`/api/propriedades/${primeira.id}`)).status, 400)

    const invalida = await chamar('/api/propriedades', 'POST', { nome: '   ' })
    assert.equal(invalida.status, 400)
    assert.equal((invalida.body as { mensagem: string }).mensagem, 'Informe o nome da propriedade.')
  })

  test('impede excluir propriedade com animais ou alimentos vinculados', async () => {
    const propriedade = await criarPropriedade()
    const animal = await criarAnimal(propriedade.id)

    const bloqueadaPorAnimal = await chamar(`/api/propriedades/${propriedade.id}`, 'DELETE')
    assert.equal(bloqueadaPorAnimal.status, 500)
    assert.equal(
      (bloqueadaPorAnimal.body as { mensagem: string }).mensagem,
      'Não foi possível concluir a operação.',
    )
    assert.equal((await chamar(`/api/propriedades/${propriedade.id}`)).status, 200)

    const outra = await criarPropriedade('Outra')
    await criarAlimento(outra.id)
    const bloqueadaPorAlimento = await chamar(`/api/propriedades/${outra.id}`, 'DELETE')
    assert.equal(bloqueadaPorAlimento.status, 500)

    await chamar(`/api/animais/${animal.id}`, 'PUT', {
      propriedadeId: propriedade.id,
      identificacao: animal.identificacao,
      sexo: animal.sexo,
      raca: animal.raca,
      status: 'VENDIDO',
    })
  })

  test('cadastra, edita e detecta conflito de identificação na mesma propriedade', async () => {
    const propriedade = await criarPropriedade()
    const animal = await criarAnimal(propriedade.id, 'Bovino 001')
    assert.equal(animal.status, 'ATIVO')

    const conflito = await chamar('/api/animais', 'POST', {
      propriedadeId: propriedade.id,
      identificacao: 'bovino 001',
      sexo: 'MACHO',
      raca: null,
    })
    assert.equal(conflito.status, 409)
    assert.match((conflito.body as { mensagem: string }).mensagem, /Já existe um animal/)

    const invalido = await chamar('/api/animais', 'POST', {
      propriedadeId: propriedade.id,
      identificacao: 'Bovino 002',
      sexo: 'OUTRO',
      raca: null,
    })
    assert.equal(invalido.status, 400)

    const lista = await chamar('/api/animais')
    assert.equal(lista.status, 200)
    const animais = lista.body as AnimalDTO[]
    assert.equal(animais.length, 1)
    assert.equal(animais[0].propriedadeNome, propriedade.nome)

    const outro = await criarAnimal(propriedade.id, 'Bovino 003')
    const edicao = await chamar(`/api/animais/${outro.id}`, 'PUT', {
      propriedadeId: propriedade.id,
      identificacao: 'Bovino 003 editado',
      sexo: 'MACHO',
      raca: 'Gir',
      status: 'VENDIDO',
    })
    assert.equal(edicao.status, 200)
    assert.equal((edicao.body as AnimalDTO).status, 'VENDIDO')
    assert.equal((edicao.body as AnimalDTO).raca, 'Gir')

    const busca = await chamar(`/api/animais/${outro.id}`)
    assert.equal((busca.body as AnimalDTO).identificacao, 'Bovino 003 editado')
    assert.equal((busca.body as AnimalDTO).status, 'VENDIDO')
  })
})

describe('API local com IndexedDB: pesagem, histórico, carência e estoque', () => {
  test('registra pesagens, calcula variação e monta histórico ordenado', async () => {
    const propriedade = await criarPropriedade()
    const animal = await criarAnimal(propriedade.id)

    const primeira = await chamar('/api/pesagens', 'POST', {
      animalId: animal.id,
      data: '2026-11-20',
      pesoKg: 350.5,
    })
    assert.equal(primeira.status, 201)

    const segunda = await chamar('/api/pesagens', 'POST', {
      animalId: animal.id,
      data: '2026-11-10',
      pesoKg: 360.25,
    })
    assert.equal(segunda.status, 201)

    const invalida = await chamar('/api/pesagens', 'POST', {
      animalId: animal.id,
      data: '2026-11-10',
      pesoKg: 0,
    })
    assert.equal(invalida.status, 400)

    const historicoPesos = await chamar(`/api/animais/${animal.id}/pesagens`)
    assert.equal(historicoPesos.status, 200)
    const pesos = historicoPesos.body as PesagemDTO[]
    assert.deepEqual(pesos.map((item) => item.data), ['2026-11-10', '2026-11-20'])
    assert.equal(pesos[0].variacaoKg, null)
    assert.equal(pesos[1].variacaoKg, -9.75)

    const produto = await chamar('/api/produtos-sanitarios', 'POST', {
      nome: 'Ivermectina',
      carenciaDias: 10,
    })
    assert.equal(produto.status, 201)
    const produtoId = (produto.body as { id: number }).id

    const vacinacao = await chamar('/api/manejos', 'POST', {
      animalId: animal.id,
      tipo: 'VACINACAO',
      data: '2026-11-15',
      descricao: 'Vacina contra febre aftosa',
    })
    assert.equal(vacinacao.status, 201)

    const sanitario = await chamar('/api/manejos', 'POST', {
      animalId: animal.id,
      produtoSanitarioId: produtoId,
      tipo: 'SANITARIO',
      data: '2099-01-01',
      descricao: null,
    })
    assert.equal(sanitario.status, 201)

    const alimento = await criarAlimento(propriedade.id)
    const consumo = await chamar('/api/registros-alimentares', 'POST', {
      animalId: animal.id,
      alimentoId: alimento.id,
      data: '2026-11-16',
      quantidade: 12.5,
    })
    assert.equal(consumo.status, 201)

    const alimentoAtualizado = await chamar(`/api/alimentos/${alimento.id}`)
    assert.equal(alimentoAtualizado.status, 200)
    assert.equal((alimentoAtualizado.body as AlimentoDTO).quantidadeDisponivel, 87.5)

    const carenciasResp = await chamar('/api/carencias')
    assert.equal(carenciasResp.status, 200)
    const carencias = carenciasResp.body as ControleCarenciaDTO[]
    assert.equal(carencias.length, 1)
    assert.equal(carencias[0].animalIdentificacao, animal.identificacao)
    assert.equal(carencias[0].produtoNome, 'Ivermectina')
    assert.equal(carencias[0].dataInicio, '2099-01-01')
    assert.equal(carencias[0].dataFim, '2099-01-11')
    assert.equal(carencias[0].status, 'EM_CARENCIA')

    const historicoResp = await chamar(`/api/animais/${animal.id}/historico`)
    assert.equal(historicoResp.status, 200)
    const historico = historicoResp.body as HistoricoAnimalDTO[]
    assert.deepEqual(historico, [
      { tipo: 'SANITARIO', data: '2099-01-01', informacao: 'Ivermectina' },
      { tipo: 'PESAGEM', data: '2026-11-20', informacao: '350.50 kg' },
      { tipo: 'ALIMENTACAO', data: '2026-11-16', informacao: 'Ração de engorda · 12.500 KG' },
      { tipo: 'VACINACAO', data: '2026-11-15', informacao: 'Vacina contra febre aftosa' },
      { tipo: 'PESAGEM', data: '2026-11-10', informacao: '360.25 kg' },
    ])
  })

  test('registra morte e bloqueia novos registros para o animal', async () => {
    const propriedade = await criarPropriedade()
    const animal = await criarAnimal(propriedade.id)

    const morte = await chamar('/api/manejos/morte', 'POST', {
      animalId: animal.id,
      data: '2026-11-22',
      descricao: 'Doença respiratória',
    })
    assert.equal(morte.status, 201)
    const manejo = morte.body as { tipo: string; descricao: string }
    assert.equal(manejo.tipo, 'OUTRO')
    assert.equal(manejo.descricao, 'Morte registrada: Doença respiratória')

    const busca = await chamar(`/api/animais/${animal.id}`)
    assert.equal((busca.body as AnimalDTO).status, 'MORTO')

    const pesagem = await chamar('/api/pesagens', 'POST', {
      animalId: animal.id,
      data: '2026-11-23',
      pesoKg: 300,
    })
    assert.equal(pesagem.status, 400)
    assert.match((pesagem.body as { mensagem: string }).mensagem, /não existe ou não está ativo/)

    const manejoDepois = await chamar('/api/manejos', 'POST', {
      animalId: animal.id,
      tipo: 'VACINACAO',
      data: '2026-11-23',
      descricao: 'Teste',
    })
    assert.equal(manejoDepois.status, 400)
  })

  test('controla estoque e rejeita consumo acima do disponível sem alterar dados', async () => {
    const propriedade = await criarPropriedade()
    const animal = await criarAnimal(propriedade.id)
    const alimento = await criarAlimento(propriedade.id)

    const excede = await chamar('/api/registros-alimentares', 'POST', {
      animalId: animal.id,
      alimentoId: alimento.id,
      data: '2026-11-22',
      quantidade: 150,
    })
    assert.equal(excede.status, 400)
    assert.match((excede.body as { mensagem: string }).mensagem, /excede o estoque disponível/)

    const estoque = await chamar(`/api/alimentos/${alimento.id}`)
    assert.equal((estoque.body as AlimentoDTO).quantidadeDisponivel, 100)
    const historico = await chamar(`/api/animais/${animal.id}/historico`)
    assert.deepEqual(historico.body, [])

    const consumo = await chamar('/api/registros-alimentares', 'POST', {
      animalId: animal.id,
      alimentoId: alimento.id,
      data: '2026-11-22',
      quantidade: 30.125,
    })
    assert.equal(consumo.status, 201)

    const estoqueFinal = await chamar(`/api/alimentos/${alimento.id}`)
    assert.equal((estoqueFinal.body as AlimentoDTO).quantidadeDisponivel, 69.875)

    const edicao = await chamar(`/api/alimentos/${alimento.id}`, 'PUT', {
      nome: 'Ração premium',
      unidade: 'SACA',
      quantidadeDisponivel: 12.3456,
    })
    assert.equal(edicao.status, 200)
    assert.equal((edicao.body as AlimentoDTO).nome, 'Ração premium')
    assert.equal((edicao.body as AlimentoDTO).unidade, 'SACA')
    assert.equal((edicao.body as AlimentoDTO).quantidadeDisponivel, 12.346)
  })

  test('valida propriedade, produto, alimento e rotas não encontradas', async () => {
    const animalSemPropriedade = await chamar('/api/animais', 'POST', {
      propriedadeId: 999,
      identificacao: 'Bovino 009',
      sexo: 'MACHO',
      raca: null,
    })
    assert.equal(animalSemPropriedade.status, 400)

    const alimentoSemPropriedade = await chamar('/api/alimentos', 'POST', {
      propriedadeId: 999,
      nome: 'Silagem',
      unidade: 'KG',
      quantidadeDisponivel: 10,
    })
    assert.equal(alimentoSemPropriedade.status, 400)

    const produtoInvalido = await chamar('/api/produtos-sanitarios', 'POST', {
      nome: 'Vermífugo',
      carenciaDias: -1,
    })
    assert.equal(produtoInvalido.status, 400)

    const inexistente = await chamar('/api/rota-inexistente')
    assert.equal(inexistente.status, 404)
    assert.deepEqual(inexistente.body, {})

    const jsonInvalido = await processarRequisicaoLocal('/api/propriedades', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{broken',
    })
    assert.equal(jsonInvalido.status, 400)
    assert.deepEqual(jsonInvalido.body, {})
  })
})

describe('Transação e camada frontend offline', () => {
  test('desfaz escritas quando a transação falha', async () => {
    await assert.rejects(
      executarTransacao(['propriedade', 'animal'], 'readwrite', async (contexto) => {
        await contexto.adicionar('propriedade', { nome: 'Propriedade descartada' })
        throw new Error('falha proposital')
      }),
      /falha proposital/,
    )

    const resposta = await chamar('/api/propriedades')
    assert.deepEqual(resposta.body, [])
  })

  test('requisitar não usa fetch e preserva o formato das respostas', async () => {
    const fetchOriginal = globalThis.fetch
    let chamadasFetch = 0
    globalThis.fetch = (async () => {
      chamadasFetch += 1
      throw new Error('fetch não deveria ser chamado')
    }) as typeof fetch

    try {
      assert.deepEqual(await requisitar<PropriedadeDTO[]>('/api/propriedades'), [])

      const propriedade = await requisitar<PropriedadeDTO>('/api/propriedades', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nome: 'Fazenda Offline' }),
      })
      assert.equal(propriedade.nome, 'Fazenda Offline')

      const animal = await requisitar<AnimalDTO>('/api/animais', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          propriedadeId: propriedade.id,
          identificacao: 'Bovino Offline',
          sexo: 'MACHO',
          raca: 'Nelore',
        }),
      })
      assert.equal(animal.status, 'ATIVO')

      await assert.rejects(
        requisitar('/api/animais', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            propriedadeId: propriedade.id,
            identificacao: 'bovino offline',
            sexo: 'MACHO',
            raca: 'Nelore',
          }),
        }),
        /Já existe um animal/,
      )

      const semVinculo = await requisitar<PropriedadeDTO>('/api/propriedades', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nome: 'Propriedade vazia' }),
      })
      const exclusao = await requisitar<unknown>(`/api/propriedades/${semVinculo.id}`, {
        method: 'DELETE',
      })
      assert.deepEqual(exclusao, {})

      assert.equal(chamadasFetch, 0)
    } finally {
      globalThis.fetch = fetchOriginal
    }
  })
})
