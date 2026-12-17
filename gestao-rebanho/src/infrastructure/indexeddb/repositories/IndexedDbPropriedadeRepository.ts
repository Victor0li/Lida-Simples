import type { Propriedade } from '../../../domain/entities/Propriedade.js'
import type {
  PropriedadeRepository,
  PropriedadeResumo,
} from '../../../domain/repositories/PropriedadeRepositoryContract.js'
import type { ContextoIdb } from '../database.js'

interface PropriedadeRegistro {
  id: number
  nome: string
}

interface RegistroComPropriedade {
  propriedadeId: number
}

export class IndexedDbPropriedadeRepository implements PropriedadeRepository {
  constructor(private readonly contexto: ContextoIdb) {}

  async criar(propriedade: Propriedade): Promise<PropriedadeResumo> {
    const id = await this.contexto.adicionar('propriedade', { nome: propriedade.nome })
    return { id, nome: propriedade.nome }
  }

  async listar(): Promise<PropriedadeResumo[]> {
    const propriedades = await this.contexto.obterTodos<PropriedadeRegistro>('propriedade')
    return propriedades
      .sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR') || a.id - b.id)
      .map((item) => ({ id: item.id, nome: item.nome }))
  }

  async buscarPorId(id: number): Promise<PropriedadeResumo | null> {
    if (!Number.isInteger(id) || id <= 0) return null
    const encontrada = await this.contexto.obter<PropriedadeRegistro>('propriedade', id)
    return encontrada ? { id: encontrada.id, nome: encontrada.nome } : null
  }

  async atualizar(propriedade: Propriedade): Promise<PropriedadeResumo | null> {
    if (propriedade.id === null) return null
    const atual = await this.contexto.obter<PropriedadeRegistro>('propriedade', propriedade.id)
    if (!atual) return null
    const registro: PropriedadeRegistro = { id: propriedade.id, nome: propriedade.nome }
    await this.contexto.colocar('propriedade', registro)
    return { id: registro.id, nome: registro.nome }
  }

  async excluir(id: number): Promise<boolean> {
    if (!Number.isInteger(id) || id <= 0) return false
    const atual = await this.contexto.obter<PropriedadeRegistro>('propriedade', id)
    if (!atual) return false

    if (this.contexto.possuiLoja('animal')) {
      const animais = await this.contexto.obterTodos<RegistroComPropriedade>('animal')
      if (animais.some((animal) => Number(animal.propriedadeId) === id)) {
        throw new Error('Existem animais vinculados a esta propriedade.')
      }
    }

    if (this.contexto.possuiLoja('alimento')) {
      const alimentos = await this.contexto.obterTodos<RegistroComPropriedade>('alimento')
      if (alimentos.some((alimento) => Number(alimento.propriedadeId) === id)) {
        throw new Error('Existem alimentos vinculados a esta propriedade.')
      }
    }

    await this.contexto.excluir('propriedade', id)
    return true
  }
}
