/*
 * Deterministic BotArena bidding strategy — short note
 * -----------------------------------------------------
 * Each input line is one moment: `order size ceiling capacity seat`.
 * Cost is 3 points per capacity unit, so a valid bid must be an integer
 * above 3*size, at or below the ceiling, and size must fit the capacity
 * left; where no such bid exists this strategy passes.
 *
 * Otherwise it bids cost + a markup. The markup grows with the headroom
 * between cost and ceiling and with order size, shrinks late in the duel
 * (stranded capacity earns nothing) and when capacity is plentiful per
 * remaining order, and grows when capacity is scarce. Early on, when
 * capacity is scarce relative to the orders left, it passes on orders
 * whose markup per capacity unit is too thin, reserving capacity for
 * better orders; that reserve threshold fades to zero as the duel ends.
 * Seat 2, which loses ties, shades its markup slightly differently from
 * seat 1. Every term is a fixed constant and a pure function of the line:
 * no randomness, no clock, no state between lines, so the same input
 * always produces byte-identical output.
 *
 * The constants were tuned offline by simulating full two-leg duels
 * against the BotArena reference bots (Sprint, Marge, Taktik, Zufall-fix)
 * over thousands of seeds; see README.md for the measured results.
 */
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

// Tuned constants (see note above).
const BASE = 2.65;        // markup floor before other terms
const HEAD_SHARE = 0.35; // share of (ceiling - cost) added to the markup
const SIZE_COEF = 0.41;  // extra markup per capacity unit above 1
const SEAT2 = -0.30;      // seat 2 adjustment (it loses ties)
const LATE = -0.50;       // adjustment in the last 6 orders
const SCARCE = 1.69;      // extra markup when capacity per order is low
const RESERVE = 0.37;     // early profit-per-unit threshold for bidding

export function bidFor(
  order: number,
  size: number,
  ceiling: number,
  capacity: number,
  seat: number,
): number | null {
  const cost = size * 3;
  const head = ceiling - cost;
  if (size > capacity || head < 1) return null; // no valid bid exists
  const ordersLeft = 31 - order; // including the current order
  const capPerOrder = capacity / ordersLeft;
  let markup =
    BASE +
    HEAD_SHARE * head +
    SIZE_COEF * (size - 1) +
    (seat === 2 ? SEAT2 : 0) +
    (ordersLeft <= 6 ? LATE : 0) +
    SCARCE * Math.max(0, 1.2 - capPerOrder);
  markup = Math.max(1, Math.min(head, Math.round(markup)));
  // Reserve scarce early capacity for orders paying more per unit.
  const timeFactor = Math.max(0, Math.min(1, (ordersLeft - 4) / 14));
  const scarcityFactor = Math.max(0, Math.min(1, (2.2 - capPerOrder) / 1.4));
  if (markup / size < RESERVE * timeFactor * scarcityFactor) return null;
  return cost + markup;
}

function main(): void {
  const inputDir = process.env.MAKEFUN_INPUT_DIR ?? "/input";
  const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  const files = readdirSync(inputDir).filter((f) => f.endsWith(".in")).sort();
  mkdirSync(outputDir, { recursive: true });
  for (const file of files) {
    const lines = readFileSync(join(inputDir, file), "utf8").trim().split(/\r?\n/);
    const n = Number(lines[0]);
    const answers: string[] = [];
    for (let i = 0; i < n; i++) {
      const [order, size, ceiling, capacity, seat] = lines[i + 1]
        .trim()
        .split(/\s+/)
        .map(Number);
      const bid = bidFor(order, size, ceiling, capacity, seat);
      answers.push(bid === null ? "pass" : String(bid));
    }
    writeFileSync(join(outputDir, file.replace(/\.in$/, ".out")), answers.join("\n") + "\n");
  }
}

// Run only when executed directly, not when imported by tests.
if (process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href) {
  main();
}
