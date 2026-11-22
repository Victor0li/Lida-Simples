export function filtrarAnimaisPorIdentificacao<T extends { identificacao: string }>(
  animais: T[],
  termo: string,
): T[] {
  const busca = termo.trim().toLocaleLowerCase('pt-BR')
  return busca ? animais.filter((animal) => animal.identificacao.toLocaleLowerCase('pt-BR').includes(busca)) : animais
}

export function textoContagem(quantidade: number, singular: string, plural: string): string {
  return `${quantidade} ${quantidade === 1 ? singular : plural}`
}
