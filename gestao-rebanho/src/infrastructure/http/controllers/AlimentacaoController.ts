import type { Request, Response } from 'express'
import type { RegistrarConsumo } from '../../../application/use-cases/alimentacao/RegistrarConsumo.js'
import type { AtualizarAlimento } from '../../../application/use-cases/alimento/AtualizarAlimento.js'
import type { BuscarAlimento } from '../../../application/use-cases/alimento/BuscarAlimento.js'
import type { CriarAlimento } from '../../../application/use-cases/alimento/CriarAlimento.js'
import type { ListarAlimento } from '../../../application/use-cases/alimento/ListarAlimento.js'
import { respondError } from '../respondError.js'

export class AlimentacaoController {
  private readonly listarAlimentos: ListarAlimento
  private readonly buscarAlimento: BuscarAlimento
  private readonly criarAlimento: CriarAlimento
  private readonly atualizarAlimento: AtualizarAlimento
  private readonly registrarConsumo: RegistrarConsumo

  constructor(
    listarAlimentos: ListarAlimento,
    buscarAlimento: BuscarAlimento,
    criarAlimento: CriarAlimento,
    atualizarAlimento: AtualizarAlimento,
    registrarConsumo: RegistrarConsumo,
  ) {
    this.listarAlimentos = listarAlimentos
    this.buscarAlimento = buscarAlimento
    this.criarAlimento = criarAlimento
    this.atualizarAlimento = atualizarAlimento
    this.registrarConsumo = registrarConsumo
  }

  async listar(_requisicao: Request, resposta: Response): Promise<void> {
    try {
      resposta.json(await this.listarAlimentos.executar())
    } catch (erro) {
      respondError(resposta, erro)
    }
  }

  async buscar(requisicao: Request, resposta: Response): Promise<void> {
    try {
      resposta.json(await this.buscarAlimento.executar(String(requisicao.params.id)))
    } catch (erro) {
      respondError(resposta, erro)
    }
  }

  async criar(requisicao: Request, resposta: Response): Promise<void> {
    try {
      resposta.status(201).json(await this.criarAlimento.executar(requisicao.body))
    } catch (erro) {
      respondError(resposta, erro)
    }
  }

  async atualizar(requisicao: Request, resposta: Response): Promise<void> {
    try {
      resposta.json(await this.atualizarAlimento.executar(String(requisicao.params.id), requisicao.body))
    } catch (erro) {
      respondError(resposta, erro)
    }
  }

  async consumo(requisicao: Request, resposta: Response): Promise<void> {
    try {
      resposta.status(201).json(await this.registrarConsumo.executar(requisicao.body))
    } catch (erro) {
      respondError(resposta, erro)
    }
  }
}
