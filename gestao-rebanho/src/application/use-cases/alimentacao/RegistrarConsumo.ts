import {
  ErroDeValidacaoRegistroAlimentar,
  RegistroAlimentar,
  type RegistroAlimentarProps,
} from '../../../domain/entities/RegistroAlimentar.js'
import type { RegistroAlimentarRepository } from '../../../domain/repositories/RegistroAlimentarRepositoryContract.js'

export class RegistrarConsumo {
  constructor(private readonly repository: RegistroAlimentarRepository) {}

  async executar(dados: RegistroAlimentarProps): Promise<RegistroAlimentar> {
    const registro = new RegistroAlimentar(dados)
    const animal = await this.repository.buscarAnimalAtivoPorId(registro.animalId)
    if (!animal) {
      throw new ErroDeValidacaoRegistroAlimentar('O animal não existe ou não está ativo.')
    }

    const alimento = await this.repository.buscarAlimentoPorId(registro.alimentoId)
    if (!alimento) {
      throw new ErroDeValidacaoRegistroAlimentar('O alimento selecionado não existe.')
    }

    if (registro.quantidade > alimento.quantidadeDisponivel) {
      throw new ErroDeValidacaoRegistroAlimentar('A quantidade consumida excede o estoque disponível.')
    }

    return this.repository.registrarConsumo(registro)
  }
}
