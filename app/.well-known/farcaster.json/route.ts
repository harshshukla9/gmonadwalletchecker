import { NextResponse } from "next/server"
import { APP_URL } from "../../../lib/constants"

export async function GET() {
  const farcasterConfig = {
    // TODO: Add your own account association
    frame: {
      version: "1",
      name: "Gmonad Airdrop Checker",
      iconUrl: `${APP_URL}/images/icon.png`,
      homeUrl: `${APP_URL}`,
      imageUrl: `${APP_URL}/images/feed.png`,
      screenshotUrls: [],
      tags: ["gmonad", "airdrop", "wallet-checker", "miniapp"],
      primaryCategory: "finance",
      buttonTitle: "Check GMON",
      splashImageUrl: `${APP_URL}/images/splash.png`,
      splashBackgroundColor: "#050505",
      webhookUrl: `${APP_URL}/api/webhook`,
    },
  }

  return NextResponse.json(farcasterConfig)
}
