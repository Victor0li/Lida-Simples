export interface PropriedadeResumo {
  id: number
  nome: string
}

export interface PropriedadeRepository {
  listar(): Promise<PropriedadeResumo[]>
  buscarPorId(id: number): Promise<PropriedadeResumo | null>
}
