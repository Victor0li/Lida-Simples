import {
  calcularStatusCarencia,
  type ControleCarenciaDetalhado,
  type ControleCarenciaProps,
} from '../../../domain/entities/ControleCarencia.js'
import type { ControleCarenciaRepository } from '../../../domain/repositories/ControleCarenciaRepositoryContract.js'
import type { ContextoIdb } from '../database.js'

interface CarenciaRegistro {
  id: number
  animalId: number
  produtoSanitarioId: number
  manejoId: number
  dataInicio: string
  dataFim: string
  status: string
}

interface AnimalRegistro {
  id: number
  identificacao: string
}

interface ProdutoRegistro {
  id: number
  nome: string
}

export class IndexedDbControleCarenciaRepository implements ControleCarenciaRepository {
  constructor(private readonly contexto: ContextoIdb) {}

  async criar(carencia: Omit<ControleCarenciaProps, 'id'>): Promise<ControleCarenciaProps> {
    const id = await this.contexto.adicionar('controle_carencia', {
      animalId: carencia.animalId,
      produtoSanitarioId: carencia.produtoSanitarioId,
      manejoId: carencia.manejoId,
      dataInicio: carencia.dataInicio,
      dataFim: carencia.dataFim,
      status: carencia.status,
    })
    const dataFim = String(carencia.dataFim).slice(0, 10)
    return {
      id,
      animalId: carencia.animalId,
      produtoSanitarioId: carencia.produtoSanitarioId,
      manejoId: carencia.manejoId,
      dataInicio: String(carencia.dataInicio).slice(0, 10),
      dataFim,
      status: calcularStatusCarencia(dataFim),
    }
  }

  async listar(): Promise<ControleCarenciaDetalhado[]> {
    const [carencias, animais, produtos] = await Promise.all([
      this.contexto.obterTodos<CarenciaRegistro>('controle_carencia'),
      this.contexto.obterTodos<AnimalRegistro>('animal'),
      this.contexto.obterTodos<ProdutoRegistro>('produto_sanitario'),
    ])

    const animaisPorId = new Map(animais.map((animal) => [animal.id, animal]))
    const produtosPorId = new Map(produtos.map((produto) => [produto.id, produto]))

    return carencias
      .filter((carencia) => animaisPorId.has(Number(carencia.animalId))
        && produtosPorId.has(Number(carencia.produtoSanitarioId)))
      .map((carencia) => {
        const dataFim = String(carencia.dataFim).slice(0, 10)
        return {
          id: carencia.id,
          animalId: carencia.animalId,
          produtoSanitarioId: carencia.produtoSanitarioId,
          manejoId: carencia.manejoId,
          dataInicio: String(carencia.dataInicio).slice(0, 10),
          dataFim,
          status: calcularStatusCarencia(dataFim),
          animalIdentificacao: animaisPorId.get(Number(carencia.animalId))?.identificacao ?? '',
          produtoNome: produtosPorId.get(Number(carencia.produtoSanitarioId))?.nome ?? '',
        }
      })
      .sort((a, b) => a.dataFim.localeCompare(b.dataFim) || a.id - b.id)
  }
}
