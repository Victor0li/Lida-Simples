import {
  calcularDataFimCarencia,
  calcularStatusCarencia,
} from '../../../domain/entities/ControleCarencia.js'
import { ErroDeValidacaoManejo, Manejo, type ManejoProps } from '../../../domain/entities/Manejo.js'
import {
  validateControleCarenciaRepositoryContract,
  type ControleCarenciaRepository,
} from '../../../domain/repositories/ControleCarenciaRepositoryContract.js'
import {
  validateManejoRepositoryContract,
  type ManejoRepository,
} from '../../../domain/repositories/ManejoRepositoryContract.js'
import {
  validateProdutoSanitarioRepositoryContract,
  type ProdutoSanitarioRepository,
} from '../../../domain/repositories/ProdutoSanitarioRepositoryContract.js'

export interface RegistrarManejoInput extends ManejoProps {
  marcarMorto?: boolean
}

export class RegistrarManejo {
  private readonly manejoRepository: Pick<ManejoRepository, 'criar' | 'buscarAnimalAtivoPorId' | 'marcarAnimalComoMorto'>
  private readonly produtoRepository?: Pick<ProdutoSanitarioRepository, 'buscarPorId'>
  private readonly carenciaRepository?: Pick<ControleCarenciaRepository, 'criar'>

  constructor(
    manejoRepository: Partial<ManejoRepository>,
    produtoRepository?: Partial<ProdutoSanitarioRepository>,
    carenciaRepository?: Partial<ControleCarenciaRepository>,
  ) {
    this.manejoRepository = validateManejoRepositoryContract(manejoRepository, [
      'criar',
      'buscarAnimalAtivoPorId',
      'marcarAnimalComoMorto',
    ])
    if (produtoRepository) {
      this.produtoRepository = validateProdutoSanitarioRepositoryContract(produtoRepository, ['buscarPorId'])
    }
    if (carenciaRepository) {
      this.carenciaRepository = validateControleCarenciaRepositoryContract(carenciaRepository, ['criar'])
    }
  }

  async executar(dados: RegistrarManejoInput): Promise<Manejo> {
    const manejo = new Manejo(dados)
    const animal = await this.manejoRepository.buscarAnimalAtivoPorId(manejo.animalId)
    if (!animal) {
      throw new ErroDeValidacaoManejo('O animal não existe ou não está ativo.')
    }

    let produtoSelecionado = null
    if (manejo.tipo === 'SANITARIO') {
      if (manejo.produtoSanitarioId === null) {
        throw new ErroDeValidacaoManejo('Selecione o medicamento aplicado.')
      }
      if (!this.produtoRepository) {
        throw new Error('Repositório de ProdutoSanitario não configurado.')
      }
      produtoSelecionado = await this.produtoRepository.buscarPorId(manejo.produtoSanitarioId)
      if (!produtoSelecionado) {
        throw new ErroDeValidacaoManejo('O produto sanitário selecionado não existe.')
      }
    }

    const criado = await this.manejoRepository.criar(manejo)

    if (manejo.tipo === 'SANITARIO' && produtoSelecionado && this.carenciaRepository && criado.id !== null) {
      const dataFim = calcularDataFimCarencia(criado.data, produtoSelecionado.carenciaDias)
      await this.carenciaRepository.criar({
        animalId: criado.animalId,
        produtoSanitarioId: produtoSelecionado.id!,
        manejoId: criado.id,
        dataInicio: criado.data,
        dataFim,
        status: calcularStatusCarencia(dataFim),
      })
    }

    if (dados.marcarMorto) {
      await this.manejoRepository.marcarAnimalComoMorto(criado.animalId)
    }

    return criado
  }
}
