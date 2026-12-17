import type { ControleCarenciaDetalhado, ControleCarenciaProps } from '../entities/ControleCarencia.js'

export interface ControleCarenciaRepository {
  criar(carencia: Omit<ControleCarenciaProps, 'id'>): Promise<ControleCarenciaProps>
  listar(): Promise<ControleCarenciaDetalhado[]>
}
