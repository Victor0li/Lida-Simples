import { Manejo } from '../../../domain/entities/Manejo.js'
import type { ManejoRepository } from '../../../domain/repositories/ManejoRepositoryContract.js'
import type { ContextoIdb } from '../database.js'

interface ManejoRegistro {
  id: number
  animalId: number
  produtoSanitarioId: number | null
  data: string
  tipo: string
  descricao: string | null
}

interface AnimalRegistro {
  id: number
  status: string
}

function paraManejo(registro: ManejoRegistro): Manejo {
  return new Manejo({
    id: registro.id,
    animalId: registro.animalId,
    produtoSanitarioId: registro.produtoSanitarioId,
    data: String(registro.data).slice(0, 10),
    tipo: registro.tipo,
    descricao: registro.descricao,
  })
}

export class IndexedDbManejoRepository implements ManejoRepository {
  constructor(private readonly contexto: ContextoIdb) {}

  async criar(manejo: Manejo): Promise<Manejo> {
    const id = await this.contexto.adicionar('manejo', {
      animalId: manejo.animalId,
      produtoSanitarioId: manejo.produtoSanitarioId,
      data: manejo.data,
      tipo: manejo.tipo,
      descricao: manejo.descricao,
    })
    return paraManejo({
      id,
      animalId: manejo.animalId,
      produtoSanitarioId: manejo.produtoSanitarioId,
      data: manejo.data,
      tipo: manejo.tipo,
      descricao: manejo.descricao,
    })
  }

  async buscarAnimalAtivoPorId(animalId: number): Promise<{ id: number } | null> {
    if (!Number.isInteger(animalId) || animalId <= 0) return null
    const animal = await this.contexto.obter<AnimalRegistro>('animal', animalId)
    return animal && animal.status === 'ATIVO' ? { id: animal.id } : null
  }

  async marcarAnimalComoMorto(animalId: number): Promise<void> {
    if (!Number.isInteger(animalId) || animalId <= 0) return
    const animal = await this.contexto.obter<AnimalRegistro>('animal', animalId)
    if (!animal) return
    await this.contexto.colocar('animal', { ...animal, status: 'MORTO' })
  }
}
