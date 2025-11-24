"use client"

import Image from 'next/image'
import { useEffect, useState } from 'react'
import { useFrame } from '@/components/farcaster-provider'
import { APP_URL } from '@/lib/constants'

const FOLLOW_HANDLE = '@harshshukla'
const FOLLOW_PROFILE_URL = 'https://farcaster.xyz/harshshukla'
const FOLLOW_DELAY_SECONDS = 5
const SHARE_URL =
  'https://farcaster.xyz/miniapps/Ir7V0I-WnnDZ/gmonad-airdrop-checker   '

const formatter = Intl.NumberFormat('en-US', {
  maximumFractionDigits: 0,
})

const CONFETTI_COLORS = [
  '#f97316',
  '#facc15',
  '#fbbf24',
  '#fde047',
  '#34d399',
  '#38bdf8',
]

type Status = 'idle' | 'checking' | 'done'

type FollowState = 'idle' | 'countdown' | 'ready'

export function AirdropChecker() {
  const { actions } = useFrame()
  const [address, setAddress] = useState('')
  const [status, setStatus] = useState<Status>('idle')
  const [amount, setAmount] = useState<number | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [hasResult, setHasResult] = useState(false)
  const [followState, setFollowState] = useState<FollowState>('idle')
  const [remainingSeconds, setRemainingSeconds] = useState(
    FOLLOW_DELAY_SECONDS,
  )
  const [hasAutoCast, setHasAutoCast] = useState(false)
  const [shareIntent, setShareIntent] = useState<{ text: string } | null>(null)

  const isChecking = status === 'checking'
  const canPasteWallet = followState === 'ready'
  const canSubmit = canPasteWallet && address.trim().length > 0 && !isChecking

  useEffect(() => {
    if (followState !== 'countdown') {
      return
    }

    const interval = window.setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          window.clearInterval(interval)
          setFollowState('ready')
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return () => {
      window.clearInterval(interval)
    }
  }, [followState])

  function handleFollowClick() {
    window.open(FOLLOW_PROFILE_URL, '_blank')
    setRemainingSeconds(FOLLOW_DELAY_SECONDS)
    setFollowState('countdown')
    setHasResult(false)
    setAmount(null)
    setError(null)
    setHasAutoCast(false)
    setShareIntent(null)
  }

  function playSuccessTone() {
    try {
      const AudioContextImpl =
        typeof window !== 'undefined'
          ? window.AudioContext ||
            (window as typeof window & {
              webkitAudioContext?: typeof AudioContext
            }).webkitAudioContext
          : null

      if (!AudioContextImpl) {
        return
      }

      const audioContext = new AudioContextImpl()
      const oscillator = audioContext.createOscillator()
      const gainNode = audioContext.createGain()

      oscillator.type = 'triangle'
      oscillator.frequency.setValueAtTime(880, audioContext.currentTime)

      gainNode.gain.value = 0.001
      gainNode.gain.exponentialRampToValueAtTime(
        0.2,
        audioContext.currentTime + 0.05,
      )
      gainNode.gain.exponentialRampToValueAtTime(
        0.0001,
        audioContext.currentTime + 0.4,
      )

      oscillator.connect(gainNode).connect(audioContext.destination)
      oscillator.start()
      oscillator.stop(audioContext.currentTime + 0.4)
      oscillator.onended = () => {
        audioContext.close().catch(() => {
          // ignore close errors
        })
      }
    } catch (err) {
      console.error('Unable to play success tone', err)
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!canSubmit) {
      return
    }

    const normalizedAddress = address.trim()

    setStatus('checking')
    setError(null)
    setAmount(null)
    setHasResult(false)
    setHasAutoCast(false)
    setShareIntent(null)

    try {
      const response = await fetch('/api/airdrop', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ address: normalizedAddress }),
      })

      const payload = await response.json()
      const shortAddress =
        normalizedAddress.length > 10
          ? `${normalizedAddress.slice(0, 6)}…${normalizedAddress.slice(-4)}`
          : normalizedAddress

      if (!response.ok) {
        throw new Error(payload?.error ?? 'Unable to check address')
      }

      setHasResult(true)
      if (payload.eligible) {
        setAmount(payload.amount)
        const confirmationMessage = `✅ Confirmed ${formatter.format(
          payload.amount,
        )} GMON for ${shortAddress} with @gmonadoffical x account.\n\nWallet: ${shortAddress}\n\nStay tuned for the claim window drops.\n\nCheck your allocation:`.trim()
        setShareIntent({
          text: confirmationMessage,
        })
        playSuccessTone()
      } else {
        setError(
          'Address is not eligible yet. Double-check you pasted the wallet that received the drop.',
        )
        const exploreMessage = `🚧 ${shortAddress} isn't live yet, but @gmonadoffical x account is shipping new GMON plays.\n\nFollow along to be early for the next wave.\n\nExplore the mini app:`.trim()
        setShareIntent({
          text: exploreMessage,
        })
      }
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Unable to check address right now'
      setError(message)
    } finally {
      setStatus('done')
    }
  }

  function composeShareCast(message: string) {
    if (!actions) {
      return false
    }

    try {
      actions.composeCast({
        text: message,
        embeds: [SHARE_URL],
      })
      return true
    } catch (err) {
      console.error('Unable to compose cast', err)
      return false
    }
  }

  function handleShareCast() {
    if (!shareIntent?.text) {
      return
    }
    composeShareCast(shareIntent.text)
  }

  useEffect(() => {
    if (!shareIntent?.text || !actions || hasAutoCast) {
      return
    }

    composeShareCast(shareIntent.text)
    setHasAutoCast(true)
  }, [shareIntent, actions, hasAutoCast])

  return (
    <div className="flex w-full flex-1 flex-col items-center justify-center px-4 py-6">
      <div className="w-full max-w-xl space-y-6 rounded-2xl border border-white/10 bg-black/70 p-6 shadow-[0_20px_80px_rgba(0,0,0,0.45)] backdrop-blur-xl">
        <section className="space-y-4 text-center">
          <div className="mx-auto h-20 w-20 overflow-hidden rounded-2xl border border-white/10 bg-white/5 p-2">
            <Image
              src="/images/gmonad-logo.png"
              alt="Gmonad token logo"
              width={72}
              height={72}
              priority
              className="h-full w-full rounded-xl object-cover"
            />
          </div>
          <p className="text-sm uppercase tracking-[0.35em] text-amber-300">
            Gmonad Airdrop
          </p>
          <h1 className="text-3xl font-semibold leading-tight text-white">
            Follow first, then paste your wallet
          </h1>
          <p className="text-base text-white/70">
            Tap follow below to open {FOLLOW_HANDLE}'s profile on Farcaster. Once
            you follow, the wallet checker unlocks automatically after a
            {FOLLOW_DELAY_SECONDS}-second sync window.
          </p>
          <p className="text-xs text-white/60">
            All allocations stream directly from the official CSV in{' '}
            <a
              href="https://github.com/gmonad-dev/Gmonad-Token/blob/main/gmonad_airdrop_final.csv"
              target="_blank"
              rel="noreferrer"
              className="text-amber-300 underline decoration-dotted underline-offset-2"
            >
              gmonad-dev/Gmonad-Token
            </a>
            .
          </p>
        </section>

        <section className="rounded-2xl border border-white/10 bg-white/5 p-4">
          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-white/60">
            Step 1
          </p>
          <p className="mt-2 text-lg text-white">
            Follow {FOLLOW_HANDLE} to stay updated on claim windows & phases.
          </p>
          <div className="mt-4 flex flex-col gap-2 sm:flex-row">
            <button
              type="button"
              onClick={handleFollowClick}
              className="inline-flex w-full items-center justify-center rounded-xl bg-white/90 px-4 py-3 text-base font-semibold text-black transition hover:bg-white"
            >
              Open profile & follow
            </button>
            <div className="flex w-full items-center justify-center rounded-xl border border-white/10 px-3 py-2 text-sm text-white/70">
              {followState === 'ready' && 'Wallet checker unlocked'}
              {followState === 'countdown' &&
                `Unlocking in ${remainingSeconds}s…`}
              {followState === 'idle' &&
                'Tap follow to unlock the checker'}
            </div>
          </div>
        </section>

        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-2xl border border-white/15 bg-white/5 p-4"
        >
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold uppercase tracking-[0.25em] text-white/60">
              Step 2
            </p>
            {hasResult && !isChecking && (
              <span className="text-xs text-white/60">Last check: now</span>
            )}
          </div>

          <label htmlFor="address" className="text-base text-white">
            Paste the 0x wallet address you want to verify.
          </label>
          <div className="flex flex-col space-y-3">
            <input
              id="address"
              type="text"
              inputMode="text"
              autoComplete="off"
              placeholder="0x1234…"
              disabled={!canPasteWallet}
              className="w-full rounded-xl border border-white/10 bg-black/60 px-4 py-3 font-mono text-sm text-white placeholder:text-white/40 focus:border-amber-300 focus:outline-none disabled:cursor-not-allowed disabled:opacity-30"
              value={address}
              onChange={(event) => setAddress(event.target.value)}
            />
            {!canPasteWallet && (
              <p className="text-xs text-white/60">
                Complete the follow step to unlock the checker.
              </p>
            )}
            <button
              type="submit"
              disabled={!canSubmit}
              className="inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 px-4 py-3 text-base font-semibold text-black transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-20"
            >
              {isChecking ? 'Checking…' : 'Check eligibility'}
            </button>
          </div>
          {error && (
            <div className="rounded-lg border border-red-500/40 bg-red-500/10 p-3 text-sm text-red-200">
              {error}
            </div>
          )}
        </form>

        {amount !== null && (
          <div className="space-y-4">
            <CelebrationCard amount={amount} address={address} />
            <button
              type="button"
              onClick={handleShareCast}
              disabled={!actions || !shareIntent}
              className="w-full rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-base font-semibold text-white transition hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-30"
            >
              {actions
                ? 'Share this win on Farcaster'
                : 'Share available inside Farcaster'}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

function CelebrationCard({
  amount,
  address,
}: {
  amount: number
  address: string
}) {
  const shortAddress = `${address.slice(0, 6)}…${address.slice(-4)}`

  return (
    <div className="relative overflow-hidden rounded-2xl border border-amber-200/30 bg-gradient-to-br from-amber-400 via-orange-500 to-rose-500 p-6 text-black celebration-card">
      <CelebrationOverlay />
      <p className="text-sm uppercase tracking-[0.3em] text-black/70">
        Eligible
      </p>
      <h2 className="mt-2 text-4xl font-extrabold">
        {formatter.format(amount)} GMON
      </h2>
      <p className="mt-1 text-sm font-medium text-black/70">{shortAddress}</p>
      <p className="mt-4 text-base">
        You are in! Claims will open soon—keep notifications on for{' '}
        {FOLLOW_HANDLE}.
      </p>
    </div>
  )
}

function CelebrationOverlay() {
  return (
    <div className="pointer-events-none absolute inset-0">
      {Array.from({ length: 14 }).map((_, index) => (
        <span
          key={`confetti-${index}`}
          className="confetti-piece"
          style={{
            left: `${(index / 14) * 100}%`,
            animationDelay: `${index * 0.08}s`,
            backgroundColor: CONFETTI_COLORS[index % CONFETTI_COLORS.length],
          }}
        />
      ))}
    </div>
  )
}
