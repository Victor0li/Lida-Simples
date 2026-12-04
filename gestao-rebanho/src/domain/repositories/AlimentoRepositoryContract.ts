import type { Alimento } from '../entities/Alimento.js'
import type { PropriedadeResumo } from './PropriedadeRepositoryContract.js'

export interface AlimentoRepository {
  listar(): Promise<Alimento[]>
  criar(alimento: Alimento): Promise<Alimento>
  buscarPorId(id: number): Promise<Alimento | null>
  atualizar(alimento: Alimento): Promise<Alimento | null>
  buscarPropriedadePorId(id: number): Promise<PropriedadeResumo | null>
}
