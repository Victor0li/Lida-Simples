import { Alimento } from '../../../domain/entities/Alimento.js'
import { RegistroAlimentar } from '../../../domain/entities/RegistroAlimentar.js'
import type { RegistroAlimentarRepository } from '../../../domain/repositories/RegistroAlimentarRepositoryContract.js'
import type { ContextoIdb } from '../database.js'

interface RegistroAlimentarRegistro {
  id: number
  animalId: number
  alimentoId: number
  data: string
  quantidade: number
}

interface AlimentoRegistro {
  id: number
  propriedadeId: number
  nome: string
  unidade: string
  quantidadeDisponivel: number
}

interface AnimalRegistro {
  id: number
  status: string
}

export class IndexedDbRegistroAlimentarRepository implements RegistroAlimentarRepository {
  constructor(private readonly contexto: ContextoIdb) {}

  async registrarConsumo(registro: RegistroAlimentar): Promise<RegistroAlimentar> {
    const alimento = await this.contexto.obter<AlimentoRegistro>('alimento', registro.alimentoId)
    if (!alimento) {
      throw new Error('O alimento selecionado não existe.')
    }

    const novaQuantidade = Number((Number(alimento.quantidadeDisponivel) - registro.quantidade).toFixed(3))
    await this.contexto.colocar('alimento', {
      ...alimento,
      quantidadeDisponivel: novaQuantidade,
    })

    const id = await this.contexto.adicionar('registro_alimentar', {
      animalId: registro.animalId,
      alimentoId: registro.alimentoId,
      data: registro.data,
      quantidade: registro.quantidade,
    })

    return new RegistroAlimentar({
      id,
      animalId: registro.animalId,
      alimentoId: registro.alimentoId,
      data: registro.data,
      quantidade: registro.quantidade,
    })
  }

  async buscarAnimalAtivoPorId(animalId: number): Promise<{ id: number } | null> {
    if (!Number.isInteger(animalId) || animalId <= 0) return null
    const animal = await this.contexto.obter<AnimalRegistro>('animal', animalId)
    return animal && animal.status === 'ATIVO' ? { id: animal.id } : null
  }

  async buscarAlimentoPorId(alimentoId: number): Promise<Alimento | null> {
    if (!Number.isInteger(alimentoId) || alimentoId <= 0) return null
    const alimento = await this.contexto.obter<AlimentoRegistro>('alimento', alimentoId)
    if (!alimento) return null
    return new Alimento({
      id: alimento.id,
      propriedadeId: alimento.propriedadeId,
      nome: alimento.nome,
      unidade: alimento.unidade,
      quantidadeDisponivel: alimento.quantidadeDisponivel,
    })
  }
}
