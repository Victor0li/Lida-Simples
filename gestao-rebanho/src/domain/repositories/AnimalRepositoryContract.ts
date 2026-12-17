import type { Animal, AnimalDetalhado, HistoricoAnimalItem } from '../entities/Animal.js'
import type { PropriedadeResumo } from './PropriedadeRepositoryContract.js'

export interface AnimalRepository {
  criar(animal: Animal): Promise<AnimalDetalhado>
  listar(): Promise<AnimalDetalhado[]>
  buscarPorId(id: number): Promise<AnimalDetalhado | null>
  atualizar(animal: Animal): Promise<AnimalDetalhado | null>
  listarHistorico(animalId: number): Promise<HistoricoAnimalItem[]>
  buscarPorIdentificacaoNaPropriedade(identificacao: string, propriedadeId: number): Promise<{ id: number } | null>
  buscarPropriedadePorId(id: number): Promise<PropriedadeResumo | null>
}
