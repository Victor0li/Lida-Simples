import { CriarPesagem } from '../application/use-cases/pesagem/CriarPesagem.js'
import { ListarPesagem } from '../application/use-cases/pesagem/ListarPesagem.js'
import { CriarAnimal } from '../application/use-cases/animal/CriarAnimal.js'
import { ListarAnimal } from '../application/use-cases/animal/ListarAnimal.js'
import { BuscarAnimal } from '../application/use-cases/animal/BuscarAnimal.js'
import { AtualizarAnimal } from '../application/use-cases/animal/AtualizarAnimal.js'
import { ListarHistoricoAnimal } from '../application/use-cases/animal/ListarHistoricoAnimal.js'
import { CriarPropriedade } from '../application/use-cases/propriedade/CriarPropriedade.js'
import { ListarPropriedade } from '../application/use-cases/propriedade/ListarPropriedade.js'
import { BuscarPropriedade } from '../application/use-cases/propriedade/BuscarPropriedade.js'
import { AtualizarPropriedade } from '../application/use-cases/propriedade/AtualizarPropriedade.js'
import { ExcluirPropriedade } from '../application/use-cases/propriedade/ExcluirPropriedade.js'
import { RegistrarManejo } from '../application/use-cases/manejo/RegistrarManejo.js'
import { ListarProdutoSanitario } from '../application/use-cases/produto-sanitario/ListarProdutoSanitario.js'
import { CriarProdutoSanitario } from '../application/use-cases/produto-sanitario/CriarProdutoSanitario.js'
import { ListarControleCarencia } from '../application/use-cases/carencia/ListarControleCarencia.js'
import { ListarAlimento } from '../application/use-cases/alimento/ListarAlimento.js'
import { BuscarAlimento } from '../application/use-cases/alimento/BuscarAlimento.js'
import { CriarAlimento } from '../application/use-cases/alimento/CriarAlimento.js'
import { AtualizarAlimento } from '../application/use-cases/alimento/AtualizarAlimento.js'
import { RegistrarConsumo } from '../application/use-cases/alimentacao/RegistrarConsumo.js'
import { AnimalController } from '../infrastructure/http/controllers/AnimalController.js'
import { PropriedadeController } from '../infrastructure/http/controllers/PropriedadeController.js'
import { PesagemController } from '../infrastructure/http/controllers/PesagemController.js'
import { ManejoController } from '../infrastructure/http/controllers/ManejoController.js'
import { ProdutoSanitarioController } from '../infrastructure/http/controllers/ProdutoSanitarioController.js'
import { CarenciaController } from '../infrastructure/http/controllers/CarenciaController.js'
import { AlimentoController } from '../infrastructure/http/controllers/AlimentoController.js'
import { RegistroAlimentarController } from '../infrastructure/http/controllers/RegistroAlimentarController.js'
import { pool } from '../infrastructure/database/postgres/connection.js'
import { PostgresAnimalRepository } from '../infrastructure/database/postgres/repositories/PostgresAnimalRepository.js'
import { PostgresPropriedadeRepository } from '../infrastructure/database/postgres/repositories/PostgresPropriedadeRepository.js'
import { PostgresPesagemRepository } from '../infrastructure/database/postgres/repositories/PostgresPesagemRepository.js'
import { PostgresManejoRepository } from '../infrastructure/database/postgres/repositories/PostgresManejoRepository.js'
import { PostgresProdutoSanitarioRepository } from '../infrastructure/database/postgres/repositories/PostgresProdutoSanitarioRepository.js'
import { PostgresControleCarenciaRepository } from '../infrastructure/database/postgres/repositories/PostgresControleCarenciaRepository.js'
import { PostgresAlimentoRepository } from '../infrastructure/database/postgres/repositories/PostgresAlimentoRepository.js'
import { PostgresRegistroAlimentarRepository } from '../infrastructure/database/postgres/repositories/PostgresRegistroAlimentarRepository.js'

export interface ApplicationContainer {
  pesagemController: PesagemController
  animalController: AnimalController
  propriedadeController: PropriedadeController
  manejoController: ManejoController
  produtoSanitarioController: ProdutoSanitarioController
  carenciaController: CarenciaController
  alimentoController: AlimentoController
  registroAlimentarController: RegistroAlimentarController
}

export function createContainer(): ApplicationContainer {
  const pesagemRepository = new PostgresPesagemRepository(pool)
  const criarPesagem = new CriarPesagem(pesagemRepository)
  const listarPesagem = new ListarPesagem(pesagemRepository)
  const pesagemController = new PesagemController(criarPesagem, listarPesagem)

  const animalRepository = new PostgresAnimalRepository(pool)
  const animalController = new AnimalController(
    new CriarAnimal(animalRepository),
    new ListarAnimal(animalRepository),
    new BuscarAnimal(animalRepository),
    new AtualizarAnimal(animalRepository),
    new ListarHistoricoAnimal(animalRepository),
  )

  const propriedadeRepository = new PostgresPropriedadeRepository(pool)
  const propriedadeController = new PropriedadeController(
    new CriarPropriedade(propriedadeRepository),
    new ListarPropriedade(propriedadeRepository),
    new BuscarPropriedade(propriedadeRepository),
    new AtualizarPropriedade(propriedadeRepository),
    new ExcluirPropriedade(propriedadeRepository),
  )

  const manejoRepository = new PostgresManejoRepository(pool)
  const produtoRepository = new PostgresProdutoSanitarioRepository(pool)
  const carenciaRepository = new PostgresControleCarenciaRepository(pool)

  const manejoController = new ManejoController(
    new RegistrarManejo(manejoRepository, produtoRepository, carenciaRepository),
  )
  const produtoSanitarioController = new ProdutoSanitarioController(
    new ListarProdutoSanitario(produtoRepository),
    new CriarProdutoSanitario(produtoRepository),
  )
  const carenciaController = new CarenciaController(new ListarControleCarencia(carenciaRepository))

  const alimentoRepository = new PostgresAlimentoRepository(pool)
  const alimentoController = new AlimentoController(
    new ListarAlimento(alimentoRepository),
    new BuscarAlimento(alimentoRepository),
    new CriarAlimento(alimentoRepository),
    new AtualizarAlimento(alimentoRepository),
  )
  const registroAlimentarRepository = new PostgresRegistroAlimentarRepository(pool)
  const registroAlimentarController = new RegistroAlimentarController(
    new RegistrarConsumo(registroAlimentarRepository),
  )

  return {
    pesagemController,
    animalController,
    propriedadeController,
    manejoController,
    produtoSanitarioController,
    carenciaController,
    alimentoController,
    registroAlimentarController,
  }
}
