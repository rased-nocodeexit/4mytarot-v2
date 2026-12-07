/**
 * Client contract for saving an East-West compatibility analysis (v1 table
 * compatibility_analyses, hook useCompatibilityAnalyses.saveAnalysis).
 *
 *   POST /api/compatibility-analyses   (signed-in users; 401 otherwise)
 *     body:     SaveCompatibilityAnalysisInput
 *     200/201:  { id: string }
 *     error:    { error: string } with 4xx/5xx
 */
export interface CompatibilityPersonInput {
  name: string | null
  /** YYYY-MM-DD */
  birthDate: string
  /** HH:MM, null when not given */
  birthTime: string | null
  /** English sign keys (aries…, rat…) */
  sunSign: string
  moonSign: string | null
  chineseSign: string
}

export interface SaveCompatibilityAnalysisInput {
  person1: CompatibilityPersonInput
  person2: CompatibilityPersonInput
  westernScore: number
  moonScore: number | null
  chineseScore: number
  combinedScore: number
  analysisData: {
    westernDynamics: string
    chineseDynamics: string
    moonDynamics: string | null
  }
}

export async function saveCompatibilityAnalysis(input: SaveCompatibilityAnalysisInput): Promise<{ id: string }> {
  const res = await fetch('/api/compatibility-analyses', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'same-origin',
    body: JSON.stringify(input),
  })
  const data = (await res.json().catch(() => ({}))) as { id?: string; error?: string }
  if (!res.ok || !data.id) throw new Error(data.error ?? `HTTP ${res.status}`)
  return { id: data.id }
}
