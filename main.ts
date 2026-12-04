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

// Gate validation (mirrors the competition gate, tightened): UTF-8 text, 1-280 chars,
// not only whitespace, exactly one definite call price, the target time present,
// and no range or hedge anywhere — the judge rewards one clear number, not a spread.
function validate(text: string): void {
  if (text.length < 1 || text.length > 280) {
    throw new Error(`entry must be 1-280 characters, got ${text.length}`);
  }
  if (text.trim().length === 0) {
    throw new Error("entry must not be only whitespace");
  }
  // Exactly one definite call: "Bitcoin: $<price>" at the start, one price only.
  const call = text.match(/^Bitcoin: \$(\d[\d,]*)/);
  if (!call) {
    throw new Error("entry must open with one definite call price (Bitcoin: $...)");
  }
  const callPrices = text.match(/^Bitcoin: \$\d[\d,]*/g) ?? [];
  if (callPrices.length !== 1) {
    throw new Error(`entry must name exactly one call price, got ${callPrices.length}`);
  }
  // The target hour must be named, or the entry loses to any forecast that names it.
  if (!text.includes("21:00 WIB") || !text.includes("5 Dec 2026")) {
    throw new Error("entry must name the target time (21:00 WIB, 5 Dec 2026)");
  }
  // No range or hedge: a second price joined to the call, or weasel wording.
  const range = /\$\d[\d,]*\s*[-–—]\s*\$?\d|between\s+\$?\d|or\s+\$\d/i;
  if (range.test(text)) {
    throw new Error("entry must not give a price range");
  }
  const hedge = /\b(maybe|might|could be|possibly|perhaps|around \$|roughly \$)\b/i;
  if (hedge.test(text)) {
    throw new Error("entry must not hedge the call price");
  }
}

validate(FORECAST);
mkdirSync("/output", { recursive: true });
writeFileSync("/output/entry.txt", FORECAST, "utf8");
console.log(`wrote /output/entry.txt (${FORECAST.length} chars)`);
