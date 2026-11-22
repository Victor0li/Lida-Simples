export type StatusCarencia = 'EM_CARENCIA' | 'LIBERADO'

export interface ControleCarenciaProps {
  id?: number | null
  animalId: number
  produtoSanitarioId: number
  manejoId: number
  dataInicio: string
  dataFim: string
  status: StatusCarencia
}

export interface ControleCarenciaDetalhado extends ControleCarenciaProps {
  animalIdentificacao: string
  produtoNome: string
}

export function calcularDataFimCarencia(dataInicio: string, carenciaDias: number): string {
  const [ano, mes, dia] = dataInicio.split('-').map(Number)
  const data = new Date(Date.UTC(ano, mes - 1, dia))
  data.setUTCDate(data.getUTCDate() + carenciaDias)
  return data.toISOString().slice(0, 10)
}

export function calcularStatusCarencia(dataFim: string, dataReferencia = new Date().toISOString().slice(0, 10)): StatusCarencia {
  return dataFim < dataReferencia ? 'LIBERADO' : 'EM_CARENCIA'
}
