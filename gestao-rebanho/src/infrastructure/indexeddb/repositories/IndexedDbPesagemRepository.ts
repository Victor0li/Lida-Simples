import { Pesagem } from '../../../domain/entities/Pesagem.js'
import type { PesagemRepository } from '../../../domain/repositories/PesagemRepositoryContract.js'
import type { ContextoIdb } from '../database.js'

interface PesagemRegistro {
  id: number
  animalId: number
  data: string
  pesoKg: number
}

interface AnimalRegistro {
  id: number
  status: string
}

function normalizarPeso(pesoKg: number): number {
  return Number(pesoKg.toFixed(2))
}

function paraPesagem(registro: PesagemRegistro): Pesagem {
  return new Pesagem({
    id: registro.id,
    animalId: registro.animalId,
    data: String(registro.data).slice(0, 10),
    pesoKg: normalizarPeso(Number(registro.pesoKg)),
  })
}

export class IndexedDbPesagemRepository implements PesagemRepository {
  constructor(private readonly contexto: ContextoIdb) {}

  async criar(pesagem: Pesagem): Promise<Pesagem> {
    const pesoKg = normalizarPeso(pesagem.pesoKg)
    const id = await this.contexto.adicionar('pesagem', {
      animalId: pesagem.animalId,
      data: pesagem.data,
      pesoKg,
    })
    return paraPesagem({
      id,
      animalId: pesagem.animalId,
      data: pesagem.data,
      pesoKg,
    })
  }

  async listarPorAnimal(animalId: number): Promise<Pesagem[]> {
    const pesagens = await this.contexto.obterTodos<PesagemRegistro>('pesagem')
    return pesagens
      .filter((pesagem) => Number(pesagem.animalId) === Number(animalId))
      .sort((a, b) => String(a.data).localeCompare(String(b.data)) || a.id - b.id)
      .map(paraPesagem)
  }

  async buscarAnimalAtivoPorId(animalId: number): Promise<{ id: number } | null> {
    if (!Number.isInteger(animalId) || animalId <= 0) return null
    const animal = await this.contexto.obter<AnimalRegistro>('animal', animalId)
    return animal && animal.status === 'ATIVO' ? { id: animal.id } : null
  }
}
