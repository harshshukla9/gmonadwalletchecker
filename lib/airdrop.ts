import { readFile } from 'node:fs/promises'
import path from 'node:path'

type AllocationMap = Map<string, number>

let cachedAllocations: AllocationMap | null = null

const CSV_FILE = path.join(process.cwd(), 'gmonad_airdrop_final.csv')

async function loadAllocations(): Promise<AllocationMap> {
  if (cachedAllocations) {
    return cachedAllocations
  }

  const csv = await readFile(CSV_FILE, 'utf8')
  const lines = csv.split(/\r?\n/)
  const map: AllocationMap = new Map()

  for (let i = 1; i < lines.length; i += 1) {
    const line = lines[i]?.trim()
    if (!line) continue
    const [address, rawAmount] = line.split(',')
    if (!address || !rawAmount) continue

    const normalizedAddress = address.trim().toLowerCase()
    const amount = Number(rawAmount.trim())

    if (Number.isFinite(amount)) {
      map.set(normalizedAddress, amount)
    }
  }

  cachedAllocations = map
  return map
}

export async function lookupAllocation(address: string) {
  const allocations = await loadAllocations()
  const normalized = address.trim().toLowerCase()
  return allocations.get(normalized)
}
