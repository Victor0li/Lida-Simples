import { ErroDeValidacaoAlimento, type Alimento } from '../../../domain/entities/Alimento.js'
import type { AlimentoRepository } from '../../../domain/repositories/AlimentoRepositoryContract.js'

export class BuscarAlimento {
  constructor(private readonly repository: AlimentoRepository) {}

  async executar(valor: number | string): Promise<Alimento> {
    const id = Number(valor)
    if (!Number.isInteger(id) || id <= 0) {
      throw new ErroDeValidacaoAlimento('Informe um alimento válido.')
    }
    const alimento = await this.repository.buscarPorId(id)
    if (!alimento) {
      throw new ErroDeValidacaoAlimento('Alimento não encontrado.')
    }
    return alimento
  }
}
