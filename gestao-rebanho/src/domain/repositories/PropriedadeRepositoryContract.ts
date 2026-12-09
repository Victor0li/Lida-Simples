import type { Propriedade } from '../entities/Propriedade.js'

export interface PropriedadeResumo {
  id: number
  nome: string
}

export interface PropriedadeRepository {
  criar(propriedade: Propriedade): Promise<PropriedadeResumo>
  listar(): Promise<PropriedadeResumo[]>
  buscarPorId(id: number): Promise<PropriedadeResumo | null>
  atualizar(propriedade: Propriedade): Promise<PropriedadeResumo | null>
  excluir(id: number): Promise<boolean>
}
