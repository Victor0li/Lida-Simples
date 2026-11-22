import { ErroDeValidacao, type PesagemComVariacao } from '../../../domain/entities/Pesagem.js'
import {
  validatePesagemRepositoryContract,
  type PesagemRepository,
} from '../../../domain/repositories/PesagemRepositoryContract.js'

export class ListarPesagem {
  private readonly pesagemRepository: Pick<PesagemRepository, 'listarPorAnimal'>

  constructor(pesagemRepository: Partial<PesagemRepository>) {
    this.pesagemRepository = validatePesagemRepositoryContract(pesagemRepository, ['listarPorAnimal'])
  }

  async executar(animalId: number | string): Promise<PesagemComVariacao[]> {
    const id = Number(animalId)

    if (!Number.isInteger(id) || id <= 0) {
      throw new ErroDeValidacao('Informe um animal válido.')
    }

    const pesagens = await this.pesagemRepository.listarPorAnimal(id)

    return pesagens.map((pesagem, indice) => ({
      ...pesagem,
      variacaoKg: indice === 0
        ? null
        : Number((pesagem.pesoKg - pesagens[indice - 1].pesoKg).toFixed(2)),
    }))
  }
}
