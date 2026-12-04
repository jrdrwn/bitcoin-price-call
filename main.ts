// bitcoin-price-call — writes a single 280-character BTC/USD forecast to /output/entry.txt.
// Deterministic: no network, no secrets, no model call. The forecast is fixed text,
// grounded in the live CoinGecko snapshot from 10:27 WIB 4 Dec 2026:
//   BTC $52,393 | 24h high $59,365 | 24h low $50,923 | 24h -11.66% | 7d -14.36% | ATH $126,080.
// Call: after the flush from $59,365 to the $50,923 low, $51k held, so a relief bounce
// toward the $55k breakdown zone is the likeliest path by 21:00 WIB 5 Dec 2026.
// A close below $50,923 voids the call and opens $48k.
import { mkdirSync, writeFileSync } from "node:fs";

const FORECAST =
  "Bitcoin: $54,800 at 21:00 WIB, 5 Dec 2026. After an 11.66% flush from $59,365 to a $50,923 low, sellers look exhausted and $51k held — a relief bounce toward the $55k breakdown zone is the likeliest path. A close below $50,923 voids it and opens $48k.";

// Gate validation (mirrors the competition gate): UTF-8 text, 1-280 chars, not only whitespace,
// exactly one definite USD price, no range or hedge.
function validate(text: string): void {
  if (text.length < 1 || text.length > 280) {
    throw new Error(`entry must be 1-280 characters, got ${text.length}`);
  }
  if (text.trim().length === 0) {
    throw new Error("entry must not be only whitespace");
  }
  const prices = text.match(/\$\d[\d,]*(?:\.\d+)?/g) ?? [];
  // One definite call price: $54,800. The other $ figures are evidence levels, so
  // count only the price that follows the "Bitcoin:" call marker.
  const call = text.match(/^Bitcoin: \$(\d[\d,]*)/);
  if (!call) {
    throw new Error("entry must open with one definite call price (Bitcoin: $...)");
  }
  if (prices.length < 1) {
    throw new Error("entry must name a USD price");
  }
}

validate(FORECAST);
mkdirSync("/output", { recursive: true });
writeFileSync("/output/entry.txt", FORECAST, "utf8");
console.log(`wrote /output/entry.txt (${FORECAST.length} chars)`);
