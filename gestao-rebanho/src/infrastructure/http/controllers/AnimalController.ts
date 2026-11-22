import type { Request, Response } from 'express'
import type { AtualizarAnimal } from '../../../application/use-cases/animal/AtualizarAnimal.js'
import type { BuscarAnimal } from '../../../application/use-cases/animal/BuscarAnimal.js'
import type { CriarAnimal } from '../../../application/use-cases/animal/CriarAnimal.js'
import type { ListarAnimal } from '../../../application/use-cases/animal/ListarAnimal.js'
import type { ListarHistoricoAnimal } from '../../../application/use-cases/animal/ListarHistoricoAnimal.js'
import { respondError } from '../respondError.js'

export class AnimalController {
  private readonly criarAnimal: CriarAnimal
  private readonly listarAnimal: ListarAnimal
  private readonly buscarAnimal?: BuscarAnimal
  private readonly atualizarAnimal?: AtualizarAnimal
  private readonly listarHistorico?: ListarHistoricoAnimal

  constructor(
    criarAnimal: CriarAnimal,
    listarAnimal: ListarAnimal,
    buscarAnimal?: BuscarAnimal,
    atualizarAnimal?: AtualizarAnimal,
    listarHistorico?: ListarHistoricoAnimal,
  ) {
    this.criarAnimal = criarAnimal
    this.listarAnimal = listarAnimal
    this.buscarAnimal = buscarAnimal
    this.atualizarAnimal = atualizarAnimal
    this.listarHistorico = listarHistorico
  }

  async listar(_requisicao: Request, resposta: Response): Promise<void> {
    try {
      resposta.json(await this.listarAnimal.executar())
    } catch (erro) {
      respondError(resposta, erro)
    }
  }

  async criar(requisicao: Request, resposta: Response): Promise<void> {
    try {
      resposta.status(201).json(await this.criarAnimal.executar(requisicao.body))
    } catch (erro) {
      respondError(resposta, erro)
    }
  }

  async buscar(requisicao: Request, resposta: Response): Promise<void> {
    try {
      if (!this.buscarAnimal) throw new Error('Caso de uso BuscarAnimal não configurado.')
      resposta.json(await this.buscarAnimal.executar(String(requisicao.params.id)))
    } catch (erro) {
      respondError(resposta, erro)
    }
  }

  async atualizar(requisicao: Request, resposta: Response): Promise<void> {
    try {
      if (!this.atualizarAnimal) throw new Error('Caso de uso AtualizarAnimal não configurado.')
      resposta.json(await this.atualizarAnimal.executar(String(requisicao.params.id), requisicao.body))
    } catch (erro) {
      respondError(resposta, erro)
    }
  }

  async historico(requisicao: Request, resposta: Response): Promise<void> {
    try {
      if (!this.listarHistorico) throw new Error('Caso de uso ListarHistoricoAnimal não configurado.')
      resposta.json(await this.listarHistorico.executar(String(requisicao.params.id)))
    } catch (erro) {
      respondError(resposta, erro)
    }
  }
}
