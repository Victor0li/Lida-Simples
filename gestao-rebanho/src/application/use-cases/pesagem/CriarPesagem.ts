import { ErroDeValidacao, Pesagem, type PesagemProps } from '../../../domain/entities/Pesagem.js'
import {
  validatePesagemRepositoryContract,
  type AnimalAtivoResumo,
  type PesagemRepository,
} from '../../../domain/repositories/PesagemRepositoryContract.js'

type CriarPesagemRepository = Pick<
  PesagemRepository,
  'criar' | 'buscarAnimalAtivoPorId' | 'listarAnimaisAtivos'
>

export class CriarPesagem {
  private readonly pesagemRepository: CriarPesagemRepository

  constructor(pesagemRepository: Partial<PesagemRepository>) {
    this.pesagemRepository = validatePesagemRepositoryContract(
      pesagemRepository,
      ['criar', 'buscarAnimalAtivoPorId', 'listarAnimaisAtivos'],
    )
  }

  async executar(dados: PesagemProps): Promise<Pesagem> {
    const pesagem = new Pesagem(dados)
    const animal = await this.pesagemRepository.buscarAnimalAtivoPorId(pesagem.animalId)

    if (!animal) {
      throw new ErroDeValidacao('O animal não existe ou não está ativo.')
    }

    return this.pesagemRepository.criar(pesagem)
  }

  async listarAnimaisAtivos(): Promise<AnimalAtivoResumo[]> {
    return this.pesagemRepository.listarAnimaisAtivos()
  }
}
