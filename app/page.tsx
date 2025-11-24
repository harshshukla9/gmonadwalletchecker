import App from '@/components/pages/app'
import { APP_URL } from '@/lib/constants'
import type { Metadata } from 'next'

const frame = {
  version: 'next',
  imageUrl: `${APP_URL}/images/feed.png`,
  button: {
    title: 'Check GMON',
    action: {
      type: 'launch_frame',
      name: 'Gmonad Airdrop Checker',
      url: APP_URL,
      splashImageUrl: `${APP_URL}/images/splash.png`,
      splashBackgroundColor: '#050505',
    },
  },
}

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: 'Gmonad Airdrop Checker',
    openGraph: {
      title: 'Gmonad Airdrop Checker',
      description:
        'Paste your wallet address to confirm your GMON allocation instantly.',
    },
    other: {
      'fc:frame': JSON.stringify(frame),
    },
  }
}

export default function Home() {
  return <App />
}
