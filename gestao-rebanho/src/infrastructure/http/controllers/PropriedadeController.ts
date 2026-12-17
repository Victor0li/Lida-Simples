import type { Request, Response } from 'express'
import type { AtualizarPropriedade } from '../../../application/use-cases/propriedade/AtualizarPropriedade.js'
import type { BuscarPropriedade } from '../../../application/use-cases/propriedade/BuscarPropriedade.js'
import type { CriarPropriedade } from '../../../application/use-cases/propriedade/CriarPropriedade.js'
import type { ExcluirPropriedade } from '../../../application/use-cases/propriedade/ExcluirPropriedade.js'
import type { ListarPropriedade } from '../../../application/use-cases/propriedade/ListarPropriedade.js'
import { respondError } from '../respondError.js'

export class PropriedadeController {
  constructor(
    private readonly criarPropriedade: CriarPropriedade,
    private readonly listarPropriedade: ListarPropriedade,
    private readonly buscarPropriedade: BuscarPropriedade,
    private readonly atualizarPropriedade: AtualizarPropriedade,
    private readonly excluirPropriedade: ExcluirPropriedade,
  ) {}

  async listar(_requisicao: Request, resposta: Response): Promise<void> {
    try {
      resposta.json(await this.listarPropriedade.executar())
    } catch (erro) {
      respondError(resposta, erro)
    }
  }

  async criar(requisicao: Request, resposta: Response): Promise<void> {
    try {
      resposta.status(201).json(await this.criarPropriedade.executar(requisicao.body))
    } catch (erro) {
      respondError(resposta, erro)
    }
  }

  async buscar(requisicao: Request, resposta: Response): Promise<void> {
    try {
      resposta.json(await this.buscarPropriedade.executar(String(requisicao.params.id)))
    } catch (erro) {
      respondError(resposta, erro)
    }
  }

  async atualizar(requisicao: Request, resposta: Response): Promise<void> {
    try {
      resposta.json(await this.atualizarPropriedade.executar(String(requisicao.params.id), requisicao.body))
    } catch (erro) {
      respondError(resposta, erro)
    }
  }

  async excluir(requisicao: Request, resposta: Response): Promise<void> {
    try {
      await this.excluirPropriedade.executar(String(requisicao.params.id))
      resposta.status(204).send()
    } catch (erro) {
      respondError(resposta, erro)
    }
  }
}
