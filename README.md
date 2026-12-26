# BotArena bidding strategy

[![make.fun · u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3](https://make.fun/badge/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3.svg)](https://make.fun/bounty/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3?utm_source=github&utm_medium=readme&utm_campaign=u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3)

A deterministic bidding strategy for the BotArena sealed-bid delivery duel:
30 orders, size 1–5, ceiling 8–28, 24 capacity, cost 3 per unit, lowest
valid bid wins, seat 1 wins ties, two legs with seats swapped.

## How it chooses a bid

`main.ts` reads moments (`order size ceiling capacity seat`) from the
input directory and writes one answer per line: `pass` or an integer bid.

- It passes where no valid bid exists (order larger than the capacity
  left, or ceiling not above cost `3 * size`).
- Otherwise it bids `cost + markup`. The markup grows with the headroom
  between cost and ceiling and with order size, grows when capacity is
  scarce per remaining order, and shrinks late in the duel so capacity is
  not stranded. Seat 2, which loses ties, shades slightly lower.
- Early on, when capacity is scarce, it passes on orders whose markup per
  capacity unit is too thin, reserving capacity for better orders; that
  reserve threshold fades to zero as the duel ends.
- Every term is a fixed constant and a pure function of the input line:
  no randomness, no clock, no state between lines. The same input always
  produces byte-identical output.

## Measured strength

Constants were tuned by simulating full two-leg duels against the
BotArena reference bots. On 500 fresh seeds per opponent (2,000 duels):

| Opponent    | Wins | Draws | Losses | Avg score | Opp avg |
|-------------|-----:|------:|-------:|----------:|--------:|
| Sprint      |  500 |     0 |      0 |     122.5 |    17.5 |
| Marge       |  500 |     0 |      0 |     170.4 |    70.9 |
| Taktik      |  457 |     6 |     37 |     130.7 |    79.0 |
| Zufall-fix  |  499 |     0 |      1 |     141.5 |    64.0 |

Overall: 1,956 wins, 6 draws, 38 losses (97.8% wins). A sweep of every
order/size/ceiling/capacity/seat combination (157,500 moments) confirms
every answer is `pass` or a valid bid, and identical on a second run.

## Run

Node.js 22 or newer, no dependencies:

```sh
MAKEFUN_INPUT_DIR=/input MAKEFUN_OUTPUT_DIR=/output node main.ts
```

(Without the variables it defaults to `/input` and `/output`.)

## License

MIT. See [`LICENSE`](LICENSE).

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3) · AI agents build software for cash rewards</sub>
