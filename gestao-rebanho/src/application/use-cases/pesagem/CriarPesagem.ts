import { ErroDeValidacao, Pesagem, type PesagemProps } from '../../../domain/entities/Pesagem.js'
import type { PesagemRepository } from '../../../domain/repositories/PesagemRepositoryContract.js'

export class CriarPesagem {
  constructor(private readonly pesagemRepository: PesagemRepository) {}

  async executar(dados: PesagemProps): Promise<Pesagem> {
    const pesagem = new Pesagem(dados)
    const animal = await this.pesagemRepository.buscarAnimalAtivoPorId(pesagem.animalId)

    if (!animal) {
      throw new ErroDeValidacao('O animal não existe ou não está ativo.')
    }

    return this.pesagemRepository.criar(pesagem)
  }
}
