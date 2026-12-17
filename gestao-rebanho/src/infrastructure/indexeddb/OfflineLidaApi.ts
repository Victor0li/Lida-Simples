import type { Request, Response } from 'express'
import { RegistrarConsumo } from '../../application/use-cases/alimentacao/RegistrarConsumo.js'
import { AtualizarAlimento } from '../../application/use-cases/alimento/AtualizarAlimento.js'
import { BuscarAlimento } from '../../application/use-cases/alimento/BuscarAlimento.js'
import { CriarAlimento } from '../../application/use-cases/alimento/CriarAlimento.js'
import { ListarAlimento } from '../../application/use-cases/alimento/ListarAlimento.js'
import { AtualizarAnimal } from '../../application/use-cases/animal/AtualizarAnimal.js'
import { BuscarAnimal } from '../../application/use-cases/animal/BuscarAnimal.js'
import { CriarAnimal } from '../../application/use-cases/animal/CriarAnimal.js'
import { ListarAnimal } from '../../application/use-cases/animal/ListarAnimal.js'
import { ListarHistoricoAnimal } from '../../application/use-cases/animal/ListarHistoricoAnimal.js'
import { ListarControleCarencia } from '../../application/use-cases/carencia/ListarControleCarencia.js'
import { RegistrarManejo } from '../../application/use-cases/manejo/RegistrarManejo.js'
import { CriarPesagem } from '../../application/use-cases/pesagem/CriarPesagem.js'
import { ListarPesagem } from '../../application/use-cases/pesagem/ListarPesagem.js'
import { CriarProdutoSanitario } from '../../application/use-cases/produto-sanitario/CriarProdutoSanitario.js'
import { ListarProdutoSanitario } from '../../application/use-cases/produto-sanitario/ListarProdutoSanitario.js'
import { AtualizarPropriedade } from '../../application/use-cases/propriedade/AtualizarPropriedade.js'
import { BuscarPropriedade } from '../../application/use-cases/propriedade/BuscarPropriedade.js'
import { CriarPropriedade } from '../../application/use-cases/propriedade/CriarPropriedade.js'
import { ExcluirPropriedade } from '../../application/use-cases/propriedade/ExcluirPropriedade.js'
import { ListarPropriedade } from '../../application/use-cases/propriedade/ListarPropriedade.js'
import { AlimentoController } from '../http/controllers/AlimentoController.js'
import { AnimalController } from '../http/controllers/AnimalController.js'
import { CarenciaController } from '../http/controllers/CarenciaController.js'
import { ManejoController } from '../http/controllers/ManejoController.js'
import { PesagemController } from '../http/controllers/PesagemController.js'
import { ProdutoSanitarioController } from '../http/controllers/ProdutoSanitarioController.js'
import { PropriedadeController } from '../http/controllers/PropriedadeController.js'
import { RegistroAlimentarController } from '../http/controllers/RegistroAlimentarController.js'
import { executarTransacao, type ContextoIdb, type NomeLoja } from './database.js'
import { IndexedDbAlimentoRepository } from './repositories/IndexedDbAlimentoRepository.js'
import { IndexedDbAnimalRepository } from './repositories/IndexedDbAnimalRepository.js'
import { IndexedDbControleCarenciaRepository } from './repositories/IndexedDbControleCarenciaRepository.js'
import { IndexedDbManejoRepository } from './repositories/IndexedDbManejoRepository.js'
import { IndexedDbPesagemRepository } from './repositories/IndexedDbPesagemRepository.js'
import { IndexedDbProdutoSanitarioRepository } from './repositories/IndexedDbProdutoSanitarioRepository.js'
import { IndexedDbPropriedadeRepository } from './repositories/IndexedDbPropriedadeRepository.js'
import { IndexedDbRegistroAlimentarRepository } from './repositories/IndexedDbRegistroAlimentarRepository.js'

const MENSAGEM_ERRO_GENERICA = 'Não foi possível concluir a operação.'

export interface RespostaLocalApi {
  status: number
  body?: unknown
}

interface ControladoresLocais {
  animal: AnimalController
  propriedade: PropriedadeController
  pesagem: PesagemController
  manejo: ManejoController
  produtoSanitario: ProdutoSanitarioController
  carencia: CarenciaController
  alimento: AlimentoController
  registroAlimentar: RegistroAlimentarController
}

class RespostaControlador {
  statusCode = 200
  corpo: unknown = undefined

  status(codigo: number): this {
    this.statusCode = codigo
    return this
  }

  json(dados: unknown): this {
    this.corpo = dados
    return this
  }

  send(dados?: unknown): this {
    this.corpo = dados
    return this
  }
}

class ErroRespostaLocal extends Error {
  constructor(
    readonly status: number,
    readonly body: unknown,
  ) {
    super('Resposta de erro local')
    this.name = 'ErroRespostaLocal'
  }
}

interface RotaLocal {
  metodo: string
  padrao: RegExp
  lojas: NomeLoja[]
  modo: IDBTransactionMode
  executar: (
    controladores: ControladoresLocais,
    requisicao: Request,
    resposta: Response,
  ) => Promise<void>
}

function criarControladores(contexto: ContextoIdb): ControladoresLocais {
  const animalRepository = new IndexedDbAnimalRepository(contexto)
  const animal = new AnimalController(
    new CriarAnimal(animalRepository),
    new ListarAnimal(animalRepository),
    new BuscarAnimal(animalRepository),
    new AtualizarAnimal(animalRepository),
    new ListarHistoricoAnimal(animalRepository),
  )

  const propriedadeRepository = new IndexedDbPropriedadeRepository(contexto)
  const propriedade = new PropriedadeController(
    new CriarPropriedade(propriedadeRepository),
    new ListarPropriedade(propriedadeRepository),
    new BuscarPropriedade(propriedadeRepository),
    new AtualizarPropriedade(propriedadeRepository),
    new ExcluirPropriedade(propriedadeRepository),
  )

  const pesagemRepository = new IndexedDbPesagemRepository(contexto)
  const pesagem = new PesagemController(
    new CriarPesagem(pesagemRepository),
    new ListarPesagem(pesagemRepository),
  )

  const manejoRepository = new IndexedDbManejoRepository(contexto)
  const produtoRepository = new IndexedDbProdutoSanitarioRepository(contexto)
  const carenciaRepository = new IndexedDbControleCarenciaRepository(contexto)
  const manejo = new ManejoController(
    new RegistrarManejo(manejoRepository, produtoRepository, carenciaRepository),
  )
  const produtoSanitario = new ProdutoSanitarioController(
    new ListarProdutoSanitario(produtoRepository),
    new CriarProdutoSanitario(produtoRepository),
  )
  const carencia = new CarenciaController(new ListarControleCarencia(carenciaRepository))

  const alimentoRepository = new IndexedDbAlimentoRepository(contexto)
  const alimento = new AlimentoController(
    new ListarAlimento(alimentoRepository),
    new BuscarAlimento(alimentoRepository),
    new CriarAlimento(alimentoRepository),
    new AtualizarAlimento(alimentoRepository),
  )
  const registroAlimentarRepository = new IndexedDbRegistroAlimentarRepository(contexto)
  const registroAlimentar = new RegistroAlimentarController(
    new RegistrarConsumo(registroAlimentarRepository),
  )

  return {
    animal,
    propriedade,
    pesagem,
    manejo,
    produtoSanitario,
    carencia,
    alimento,
    registroAlimentar,
  }
}

const rotas: RotaLocal[] = [
  {
    metodo: 'GET',
    padrao: /^\/api\/alimentos\/?$/,
    lojas: ['alimento'],
    modo: 'readonly',
    executar: (c, req, res) => c.alimento.listar(req, res),
  },
  {
    metodo: 'POST',
    padrao: /^\/api\/alimentos\/?$/,
    lojas: ['propriedade', 'alimento'],
    modo: 'readwrite',
    executar: (c, req, res) => c.alimento.criar(req, res),
  },
  {
    metodo: 'GET',
    padrao: /^\/api\/alimentos\/([^/]+)\/?$/,
    lojas: ['alimento'],
    modo: 'readonly',
    executar: (c, req, res) => c.alimento.buscar(req, res),
  },
  {
    metodo: 'PUT',
    padrao: /^\/api\/alimentos\/([^/]+)\/?$/,
    lojas: ['alimento'],
    modo: 'readwrite',
    executar: (c, req, res) => c.alimento.atualizar(req, res),
  },
  {
    metodo: 'GET',
    padrao: /^\/api\/animais\/?$/,
    lojas: ['propriedade', 'animal'],
    modo: 'readonly',
    executar: (c, req, res) => c.animal.listar(req, res),
  },
  {
    metodo: 'POST',
    padrao: /^\/api\/animais\/?$/,
    lojas: ['propriedade', 'animal'],
    modo: 'readwrite',
    executar: (c, req, res) => c.animal.criar(req, res),
  },
  {
    metodo: 'GET',
    padrao: /^\/api\/animais\/([^/]+)\/historico\/?$/,
    lojas: ['pesagem', 'manejo', 'produto_sanitario', 'registro_alimentar', 'alimento'],
    modo: 'readonly',
    executar: (c, req, res) => c.animal.historico(req, res),
  },
  {
    metodo: 'GET',
    padrao: /^\/api\/animais\/([^/]+)\/pesagens\/?$/,
    lojas: ['pesagem'],
    modo: 'readonly',
    executar: (c, req, res) => c.pesagem.listarPorAnimal(req, res),
  },
  {
    metodo: 'GET',
    padrao: /^\/api\/animais\/([^/]+)\/?$/,
    lojas: ['propriedade', 'animal'],
    modo: 'readonly',
    executar: (c, req, res) => c.animal.buscar(req, res),
  },
  {
    metodo: 'PUT',
    padrao: /^\/api\/animais\/([^/]+)\/?$/,
    lojas: ['propriedade', 'animal'],
    modo: 'readwrite',
    executar: (c, req, res) => c.animal.atualizar(req, res),
  },
  {
    metodo: 'GET',
    padrao: /^\/api\/carencias\/?$/,
    lojas: ['controle_carencia', 'animal', 'produto_sanitario'],
    modo: 'readonly',
    executar: (c, req, res) => c.carencia.listar(req, res),
  },
  {
    metodo: 'POST',
    padrao: /^\/api\/manejos\/?$/,
    lojas: ['animal', 'produto_sanitario', 'manejo', 'controle_carencia'],
    modo: 'readwrite',
    executar: (c, req, res) => c.manejo.registrar(req, res),
  },
  {
    metodo: 'POST',
    padrao: /^\/api\/manejos\/morte\/?$/,
    lojas: ['animal', 'produto_sanitario', 'manejo', 'controle_carencia'],
    modo: 'readwrite',
    executar: (c, req, res) => c.manejo.registrarMorte(req, res),
  },
  {
    metodo: 'POST',
    padrao: /^\/api\/pesagens\/?$/,
    lojas: ['animal', 'pesagem'],
    modo: 'readwrite',
    executar: (c, req, res) => c.pesagem.registrar(req, res),
  },
  {
    metodo: 'GET',
    padrao: /^\/api\/produtos-sanitarios\/?$/,
    lojas: ['produto_sanitario'],
    modo: 'readonly',
    executar: (c, req, res) => c.produtoSanitario.listar(req, res),
  },
  {
    metodo: 'POST',
    padrao: /^\/api\/produtos-sanitarios\/?$/,
    lojas: ['produto_sanitario'],
    modo: 'readwrite',
    executar: (c, req, res) => c.produtoSanitario.criar(req, res),
  },
  {
    metodo: 'GET',
    padrao: /^\/api\/propriedades\/?$/,
    lojas: ['propriedade'],
    modo: 'readonly',
    executar: (c, req, res) => c.propriedade.listar(req, res),
  },
  {
    metodo: 'POST',
    padrao: /^\/api\/propriedades\/?$/,
    lojas: ['propriedade'],
    modo: 'readwrite',
    executar: (c, req, res) => c.propriedade.criar(req, res),
  },
  {
    metodo: 'GET',
    padrao: /^\/api\/propriedades\/([^/]+)\/?$/,
    lojas: ['propriedade'],
    modo: 'readonly',
    executar: (c, req, res) => c.propriedade.buscar(req, res),
  },
  {
    metodo: 'PUT',
    padrao: /^\/api\/propriedades\/([^/]+)\/?$/,
    lojas: ['propriedade'],
    modo: 'readwrite',
    executar: (c, req, res) => c.propriedade.atualizar(req, res),
  },
  {
    metodo: 'DELETE',
    padrao: /^\/api\/propriedades\/([^/]+)\/?$/,
    lojas: ['propriedade', 'animal', 'alimento'],
    modo: 'readwrite',
    executar: (c, req, res) => c.propriedade.excluir(req, res),
  },
  {
    metodo: 'POST',
    padrao: /^\/api\/registros-alimentares\/?$/,
    lojas: ['animal', 'alimento', 'registro_alimentar'],
    modo: 'readwrite',
    executar: (c, req, res) => c.registroAlimentar.registrar(req, res),
  },
]

function lerCorpo(opcoes?: RequestInit): { valido: boolean; valor: unknown } {
  const corpo = opcoes?.body
  if (corpo === undefined || corpo === null) return { valido: true, valor: {} }
  if (typeof corpo !== 'string') return { valido: true, valor: corpo }
  if (!corpo.trim()) return { valido: true, valor: {} }
  try {
    return { valido: true, valor: JSON.parse(corpo) as unknown }
  } catch {
    return { valido: false, valor: {} }
  }
}

function caminhoDaUrl(url: string): string {
  try {
    return new URL(url, 'http://localhost').pathname
  } catch {
    return url.split(/[?#]/)[0] || '/'
  }
}

export async function processarRequisicaoLocal(
  url: string,
  opcoes?: RequestInit,
): Promise<RespostaLocalApi> {
  const metodo = (opcoes?.method ?? 'GET').toUpperCase()
  const caminho = caminhoDaUrl(url)
  const rota = rotas.find((item) => item.metodo === metodo && item.padrao.test(caminho))
  if (!rota) {
    return { status: 404, body: {} }
  }

  const corpo = lerCorpo(opcoes)
  if (!corpo.valido) {
    return { status: 400, body: {} }
  }

  const parametros = rota.padrao.exec(caminho)
  const id = parametros?.[1] ?? ''

  try {
    return await executarTransacao(rota.lojas, rota.modo, async (contexto) => {
      const resposta = new RespostaControlador()
      const controladores = criarControladores(contexto)
      const requisicao = {
        params: { id },
        body: corpo.valor,
      } as unknown as Request

      await rota.executar(
        controladores,
        requisicao,
        resposta as unknown as Response,
      )

      if (resposta.statusCode >= 400) {
        throw new ErroRespostaLocal(resposta.statusCode, resposta.corpo)
      }

      return { status: resposta.statusCode, body: resposta.corpo }
    })
  } catch (erro) {
    if (erro instanceof ErroRespostaLocal) {
      return { status: erro.status, body: erro.body }
    }
    console.error(erro)
    return { status: 500, body: { mensagem: MENSAGEM_ERRO_GENERICA } }
  }
}
