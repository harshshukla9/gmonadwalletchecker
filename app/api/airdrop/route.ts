import { lookupAllocation } from '@/lib/airdrop'
import { NextResponse } from 'next/server'
import { isAddress } from 'viem'

export async function POST(req: Request) {
  const { address } = await req.json().catch(() => ({}))

  if (typeof address !== 'string' || address.trim().length === 0) {
    return NextResponse.json(
      { error: 'Address is required' },
      { status: 400 },
    )
  }

  const sanitized = address.trim()
  if (!isAddress(sanitized)) {
    return NextResponse.json({ error: 'Invalid address' }, { status: 400 })
  }

  try {
    const amount = await lookupAllocation(sanitized)

    if (!amount) {
      return NextResponse.json({ eligible: false })
    }

    return NextResponse.json({ eligible: true, amount })
  } catch (error) {
    console.error('Airdrop lookup failed', error)
    return NextResponse.json(
      { error: 'Unable to check eligibility right now' },
      { status: 500 },
    )
  }
}
