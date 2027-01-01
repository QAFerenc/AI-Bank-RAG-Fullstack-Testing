import modelUrl from '../../backend/model/potion.bin?url'
import license from '../../backend/model/LICENSE?raw'
import config from '../../backend/search.json'
import services from '../../backend/documents/services.json'
import { documents, type Topic } from './demo'

const stop = new Set(config.stop.split(' '))
const dimensions = 256
const stride = dimensions + 4
type Passage = { source: string; text: string; vectors: Float64Array[] }
type Encoder = (text: string) => Float64Array

// The same compact WordPiece table and preprocessing as backend/semantic.py.
function encoder(data: ArrayBuffer): Encoder {
  const view = new DataView(data)
  const size = view.getUint32(0, true)
  const start = 4 + Math.ceil(size / 4) * 4
  const words = new TextDecoder().decode(new Uint8Array(data, 4, size)).split('\n')
  if (data.byteLength !== start + words.length * stride) throw new Error('Invalid embedding table')
  const vocab = new Map(words.map((word, i) => [word, start + i * stride]))
  const weights = new Int8Array(data)
  function pieces(word: string) {
    const offsets: number[] = []
    let pos = 0
    while (pos < word.length) {
      let end = word.length
      while (end > pos) {
        const offset = vocab.get((pos ? '##' : '') + word.slice(pos, end))
        if (offset !== undefined) {
          offsets.push(offset)
          break
        }
        end--
      }
      if (end === pos) return []
      pos = end
    }
    return offsets
  }
  return text => {
    const vector = new Float64Array(dimensions)
    for (const word of text.toLowerCase().match(/[a-z]+/g) ?? []) {
      if (stop.has(word) || word.length > 100) continue
      for (const offset of pieces(word)) {
        const scale = view.getFloat32(offset, true)
        for (let i = 0; i < dimensions; i++) vector[i] += scale * weights[offset + 4 + i]
      }
    }
    const norm = Math.hypot(...vector) || 1
    return vector.map(v => v / norm)
  }
}

async function buildIndex() {
  const response = await fetch(modelUrl)
  if (!response.ok) throw new Error('Embedding table unavailable')
  const embed = encoder(await response.arrayBuffer())
  const passages: Passage[] = []
  for (const [source, label] of Object.entries(config.sources)) {
    const lines = source === 'services.json' ? services.map(s => s.answer)
      : documents[source.split('.')[0] as Topic].trim().split(/\r?\n/)
    for (const text of lines.filter(Boolean)) {
      const variants = new Set([text, (label + ' ' + text).trim()])
      for (const [prefix, alias] of Object.entries(config.aliases)) {
        if (text.startsWith(prefix)) variants.add(alias)
      }
      passages.push({ source, text, vectors: [...variants].map(embed) })
    }
  }
  return { embed, passages }
}

let index: ReturnType<typeof buildIndex> | undefined
export async function semanticMatch(question: string) {
  index ??= buildIndex().catch(error => {
    index = undefined
    throw error
  })
  const { embed, passages } = await index
  const query = embed(question)
  const cosine = (v: Float64Array) => v.reduce((sum, n, i) => sum + n * query[i], 0)
  const [best, next] = passages.map(({ source, text, vectors }) => ({
    source, text, score: Math.max(...vectors.map(cosine)),
  })).sort((a, b) => b.score - a.score)
  if (best.score < config.threshold || best.score - next.score < config.margin) return
  return best
}

export function showLicense() {
  const details = document.createElement('details')
  details.className = 'demo-note'
  const summary = document.createElement('summary')
  summary.textContent = 'Local search model · MinishLab potion-base-8M'
  const notice = document.createElement('p')
  notice.textContent = license
  details.append(summary, notice)
  document.querySelector('.demo-note')!.after(details)
}
