import assert from 'node:assert/strict'
import type { Server } from 'node:http'
import type { AddressInfo } from 'node:net'
import { after, before, describe, test } from 'node:test'
import { RegistrarConsumo } from '../src/application/use-cases/alimentacao/RegistrarConsumo.js'
import { AtualizarAlimento } from '../src/application/use-cases/alimento/AtualizarAlimento.js'
import { BuscarAlimento } from '../src/application/use-cases/alimento/BuscarAlimento.js'
import { CriarAlimento } from '../src/application/use-cases/alimento/CriarAlimento.js'
import { ListarAlimento } from '../src/application/use-cases/alimento/ListarAlimento.js'
import { ListarControleCarencia } from '../src/application/use-cases/carencia/ListarControleCarencia.js'
import { RegistrarManejo } from '../src/application/use-cases/manejo/RegistrarManejo.js'
import { CriarProdutoSanitario } from '../src/application/use-cases/produto-sanitario/CriarProdutoSanitario.js'
import { ListarProdutoSanitario } from '../src/application/use-cases/produto-sanitario/ListarProdutoSanitario.js'
import { Alimento } from '../src/domain/entities/Alimento.js'
import type { ControleCarenciaDetalhado, ControleCarenciaProps } from '../src/domain/entities/ControleCarencia.js'
import { Manejo } from '../src/domain/entities/Manejo.js'
import { ProdutoSanitario } from '../src/domain/entities/ProdutoSanitario.js'
import { RegistroAlimentar } from '../src/domain/entities/RegistroAlimentar.js'
import type { AlimentoRepository } from '../src/domain/repositories/AlimentoRepositoryContract.js'
import type { ControleCarenciaRepository } from '../src/domain/repositories/ControleCarenciaRepositoryContract.js'
import type { ManejoRepository } from '../src/domain/repositories/ManejoRepositoryContract.js'
import type { ProdutoSanitarioRepository } from '../src/domain/repositories/ProdutoSanitarioRepositoryContract.js'
import type { PropriedadeResumo } from '../src/domain/repositories/PropriedadeRepositoryContract.js'
import type { RegistroAlimentarRepository } from '../src/domain/repositories/RegistroAlimentarRepositoryContract.js'
import { AlimentacaoController } from '../src/infrastructure/http/controllers/AlimentacaoController.js'
import { CarenciaController } from '../src/infrastructure/http/controllers/CarenciaController.js'
import { ManejoController } from '../src/infrastructure/http/controllers/ManejoController.js'
import { ProdutoSanitarioController } from '../src/infrastructure/http/controllers/ProdutoSanitarioController.js'
import { createApplication } from '../src/main/index.js'

class InMemoryState {
  animais = [{ id: 1, identificacao: 'Bovino 001', status: 'ATIVO' }]
  propriedades: PropriedadeResumo[] = [{ id: 1, nome: 'Fazenda Boa Vista' }]
  produtos: ProdutoSanitario[] = []
  manejos: Manejo[] = []
  carencias: ControleCarenciaDetalhado[] = []
  alimentos: Alimento[] = []
  registrosAlimentares: RegistroAlimentar[] = []
}

class InMemoryManejoRepository implements ManejoRepository {
  private readonly state: InMemoryState

  constructor(state: InMemoryState) {
    this.state = state
  }

  async criar(manejo: Manejo): Promise<Manejo> {
    const criado = new Manejo({ ...manejo, id: this.state.manejos.length + 1 })
    this.state.manejos.push(criado)
    return criado
  }

  async buscarAnimalAtivoPorId(animalId: number): Promise<{ id: number } | null> {
    return this.state.animais.find((a) => a.id === animalId && a.status === 'ATIVO') ?? null
  }

  async marcarAnimalComoMorto(animalId: number): Promise<void> {
    const animal = this.state.animais.find((a) => a.id === animalId)
    if (animal) animal.status = 'MORTO'
  }
}

class InMemoryProdutoRepository implements ProdutoSanitarioRepository {
  private readonly state: InMemoryState

  constructor(state: InMemoryState) {
    this.state = state
  }

  async listar(): Promise<ProdutoSanitario[]> {
    return this.state.produtos
  }

  async criar(produto: ProdutoSanitario): Promise<ProdutoSanitario> {
    const criado = new ProdutoSanitario({ ...produto, id: this.state.produtos.length + 1 })
    this.state.produtos.push(criado)
    return criado
  }

  async buscarPorId(id: number): Promise<ProdutoSanitario | null> {
    return this.state.produtos.find((p) => p.id === id) ?? null
  }
}

class InMemoryCarenciaRepository implements ControleCarenciaRepository {
  private readonly state: InMemoryState

  constructor(state: InMemoryState) {
    this.state = state
  }

  async criar(carencia: Omit<ControleCarenciaProps, 'id'>): Promise<ControleCarenciaProps> {
    const animal = this.state.animais.find((a) => a.id === carencia.animalId)
    const produto = this.state.produtos.find((p) => p.id === carencia.produtoSanitarioId)
    const criado: ControleCarenciaDetalhado = {
      ...carencia,
      id: this.state.carencias.length + 1,
      animalIdentificacao: animal?.identificacao ?? '',
      produtoNome: produto?.nome ?? '',
    }
    this.state.carencias.push(criado)
    return criado
  }

  async listar(): Promise<ControleCarenciaDetalhado[]> {
    return this.state.carencias
  }
}

class InMemoryAlimentoRepository implements AlimentoRepository {
  private readonly state: InMemoryState

  constructor(state: InMemoryState) {
    this.state = state
  }

  async listar(): Promise<Alimento[]> {
    return this.state.alimentos
  }

  async criar(alimento: Alimento): Promise<Alimento> {
    const criado = new Alimento({ ...alimento, id: this.state.alimentos.length + 1 })
    this.state.alimentos.push(criado)
    return criado
  }

  async buscarPorId(id: number): Promise<Alimento | null> {
    return this.state.alimentos.find((a) => a.id === id) ?? null
  }

  async atualizar(alimento: Alimento): Promise<Alimento | null> {
    const idx = this.state.alimentos.findIndex((a) => a.id === alimento.id)
    if (idx === -1) return null
    this.state.alimentos[idx] = alimento
    return alimento
  }

  async buscarPropriedadePorId(id: number): Promise<PropriedadeResumo | null> {
    return this.state.propriedades.find((p) => p.id === id) ?? null
  }
}

class InMemoryRegistroAlimentarRepository implements RegistroAlimentarRepository {
  private readonly state: InMemoryState

  constructor(state: InMemoryState) {
    this.state = state
  }

  async registrarConsumo(registro: RegistroAlimentar): Promise<RegistroAlimentar> {
    const idx = this.state.alimentos.findIndex((a) => a.id === registro.alimentoId)
    const atual = this.state.alimentos[idx]
    this.state.alimentos[idx] = new Alimento({
      ...atual,
      quantidadeDisponivel: Number((atual.quantidadeDisponivel - registro.quantidade).toFixed(3)),
    })
    const criado = new RegistroAlimentar({ ...registro, id: this.state.registrosAlimentares.length + 1 })
    this.state.registrosAlimentares.push(criado)
    return criado
  }

  async buscarAnimalAtivoPorId(animalId: number): Promise<{ id: number } | null> {
    return this.state.animais.find((a) => a.id === animalId && a.status === 'ATIVO') ?? null
  }

  async buscarAlimentoPorId(alimentoId: number): Promise<Alimento | null> {
    return this.state.alimentos.find((a) => a.id === alimentoId) ?? null
  }
}

describe('Manejos, Produtos Sanitários e Carência', () => {
  test('registra vacinação e ocorrência reprodutiva', async () => {
    const state = new InMemoryState()
    const useCase = new RegistrarManejo(new InMemoryManejoRepository(state))

    const vacinacao = await useCase.executar({
      animalId: 1,
      tipo: 'VACINACAO',
      data: '2026-11-22',
      descricao: 'Vacina contra febre aftosa',
    })
    const reproducao = await useCase.executar({
      animalId: 1,
      tipo: 'REPRODUTIVO',
      data: '2026-11-22',
      descricao: 'Cobertura',
    })

    assert.equal(vacinacao.tipo, 'VACINACAO')
    assert.equal(reproducao.tipo, 'REPRODUTIVO')
    assert.equal(state.manejos.length, 2)
  })

  test('registra medicamento e gera controle de carência automaticamente', async () => {
    const state = new InMemoryState()
    const produtoRepo = new InMemoryProdutoRepository(state)
    const carenciaRepo = new InMemoryCarenciaRepository(state)
    const produto = await new CriarProdutoSanitario(produtoRepo).executar({
      nome: 'Ivermectina 1%',
      carenciaDias: 28,
    })

    await new RegistrarManejo(new InMemoryManejoRepository(state), produtoRepo, carenciaRepo).executar({
      animalId: 1,
      produtoSanitarioId: produto.id,
      tipo: 'SANITARIO',
      data: '2026-11-22',
      descricao: 'Aplicação subcutânea',
    })

    const carencias = await new ListarControleCarencia(carenciaRepo).executar()
    assert.equal(carencias.length, 1)
    assert.equal(carencias[0].dataFim, '2026-12-20')
    assert.equal(carencias[0].produtoNome, 'Ivermectina 1%')
  })

  test('registra morte e altera status do animal para MORTO', async () => {
    const state = new InMemoryState()
    const useCase = new RegistrarManejo(new InMemoryManejoRepository(state))

    await useCase.executar({
      animalId: 1,
      tipo: 'OUTRO',
      data: '2026-11-22',
      descricao: 'Morte registrada',
      marcarMorto: true,
    })

    assert.equal(state.animais[0].status, 'MORTO')
    await assert.rejects(
      useCase.executar({ animalId: 1, tipo: 'VACINACAO', data: '2026-11-22', descricao: 'Teste' }),
      /não existe ou não está ativo/i,
    )
  })
})

describe('Alimentação e Estoque', () => {
  test('cadastra, edita e desconta estoque ao registrar consumo', async () => {
    const state = new InMemoryState()
    const alimentoRepo = new InMemoryAlimentoRepository(state)
    const registroRepo = new InMemoryRegistroAlimentarRepository(state)

    const alimento = await new CriarAlimento(alimentoRepo).executar({
      propriedadeId: 1,
      nome: 'Ração de engorda',
      unidade: 'KG',
      quantidadeDisponivel: 480,
    })
    assert.equal(alimento.quantidadeDisponivel, 480)

    await new RegistrarConsumo(registroRepo).executar({
      animalId: 1,
      alimentoId: alimento.id!,
      data: '2026-11-22',
      quantidade: 30,
    })

    const atualizado = await new BuscarAlimento(alimentoRepo).executar(alimento.id!)
    assert.equal(atualizado.quantidadeDisponivel, 450)

    await assert.rejects(
      new RegistrarConsumo(registroRepo).executar({
        animalId: 1,
        alimentoId: alimento.id!,
        data: '2026-11-22',
        quantidade: 500,
      }),
      /excede o estoque disponível/i,
    )
  })
})

describe('API HTTP e páginas dos novos módulos', () => {
  const state = new InMemoryState()
  const manejoRepo = new InMemoryManejoRepository(state)
  const produtoRepo = new InMemoryProdutoRepository(state)
  const carenciaRepo = new InMemoryCarenciaRepository(state)
  const alimentoRepo = new InMemoryAlimentoRepository(state)
  const registroRepo = new InMemoryRegistroAlimentarRepository(state)

  const app = createApplication({
    manejoController: new ManejoController(new RegistrarManejo(manejoRepo, produtoRepo, carenciaRepo)),
    produtoSanitarioController: new ProdutoSanitarioController(
      new ListarProdutoSanitario(produtoRepo),
      new CriarProdutoSanitario(produtoRepo),
    ),
    carenciaController: new CarenciaController(new ListarControleCarencia(carenciaRepo)),
    alimentacaoController: new AlimentacaoController(
      new ListarAlimento(alimentoRepo),
      new BuscarAlimento(alimentoRepo),
      new CriarAlimento(alimentoRepo),
      new AtualizarAlimento(alimentoRepo),
      new RegistrarConsumo(registroRepo),
    ),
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

  test('cadastra produto, aplica medicamento e consulta carência via HTTP', async () => {
    const prodResp = await fetch(`${endereco}/api/produtos-sanitarios`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nome: 'Oxitetraciclina', carenciaDias: 14 }),
    })
    assert.equal(prodResp.status, 201)
    const produto = await prodResp.json() as ProdutoSanitario

    const manejoResp = await fetch(`${endereco}/api/manejos`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        animalId: 1,
        produtoSanitarioId: produto.id,
        tipo: 'SANITARIO',
        data: '2026-11-22',
      }),
    })
    assert.equal(manejoResp.status, 201)

    const carenciaResp = await fetch(`${endereco}/api/carencias`)
    assert.equal(carenciaResp.status, 200)
    const carencias = await carenciaResp.json() as ControleCarenciaDetalhado[]
    assert.equal(carencias.length, 1)
    assert.equal(carencias[0].produtoNome, 'Oxitetraciclina')
  })

  test('entrega páginas HTML e scripts dos novos módulos', async () => {
    for (const caminho of [
      '/pages/manejos.html',
      '/pages/vacinacao.html',
      '/pages/medicamento.html',
      '/pages/cadastrar-produto.html',
      '/pages/alimentacao.html',
      '/pages/cadastrar-alimento.html',
      '/pages/reproducao.html',
      '/pages/morte.html',
      '/pages/carencia.html',
      '/js/carencia.js',
    ]) {
      const resposta = await fetch(`${endereco}${caminho}`)
      assert.equal(resposta.status, 200)
    }
  })
})
