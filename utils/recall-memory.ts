import type { MemoryFact, MemoryLayer } from './chat-memory'

const layers: MemoryLayer[] = ['user', 'experience', 'relationship']

function grams(text: string): Set<string> {
  const chars = Array.from(text.toLowerCase().replace(/\s/g, ''))
  const result = new Set<string>()
  for (let i = 0; i < chars.length - 1; i++)
    result.add(chars[i] + chars[i + 1])
  return result
}

export function recallFacts(facts: MemoryFact[], query: string): MemoryFact[] {
  const queryGrams = grams(query)
  return layers.flatMap(layer => facts.filter(fact => fact.layer === layer)
    .map((fact, index) => {
      const terms = grams(`${fact.content} ${fact.evidence}`)
      let overlap = 0
      queryGrams.forEach(term => { if (terms.has(term)) overlap++ })
      return { fact, score: overlap * 100 - index }
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 6)
    .map(item => item.fact))
}
