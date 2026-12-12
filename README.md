# Φ AutoGenesis · R0.2 First Boundary

Open **index.html** offline and follow **First Boundary**, or open **boundary.html** directly. Keep all files together. Select a seed and rule, choose Prepare to reach the pulse, then Run or Step. The default seed 127 highlights the largest observed response. The center view magnifies an 80 × 48 crop. All counts cover the full field.

## Does a local disturbance persist?

We [fixed the experiment](PROTOCOL.md) before running it. Within each rule, two fields start identically. At tick 800 we rotate a central square in one twin by six phases. Compare each disturbed field with its own untouched twin. The measurement removes the most common global phase offset. A changed link means the signed phase difference modulo 12 across that edge differs between twins.

| Rule | Phase recovery | 1–25 sites | Above 25 sites | Median changed sites |
|---|---:|---:|---:|---:|
| Original | 9 | 0 | 0 | 0 |
| Resource limited | 0 | 6 | 3 | 21 |

At +240 the limited fields retained 13–272 phase differences. Seed 127 had 272 changed sites, 484 changed links and 283 stock differences. The largest count describes affected area, not distance traveled. Phase recovery alone does not imply stock recovery.

**Interpretation.** The resource rule changes sensitivity to this pulse. The pulse sits directly across the imposed supply gradient. Neither a self-made boundary nor adaptive memory has been demonstrated. A useful next control is to move the pulse well inside each supply region and repeat under uniform supply.

Run `node boundary.js` to emit the 90 rows in [boundary.csv](boundary.csv). The elapsed column counts ticks since the pulse. Only +240 determines final classification. Run `node --test` for both versions.

## Φ AutoGenesis · Before the First Thought

Can a field develop spatial order from noise without a predefined individual?
R0.1 explores this question with a cyclic cellular automaton.

**Run offline** — Download the branch ZIP, extract it, and open index.html in a modern browser. Keep both JS files beside it. No server, model, network connection or install required. Start with seed 369. Try 30 ticks/s, then pause or rewind and step through the transition. Speed is a target and depends on display refresh. Reduced motion starts paused.

## The human choices

We choose a 240 × 144 torus, twelve phases, simultaneous updates and four cardinal neighbors. A site in phase k advances to (k+1) mod 12 if any neighbor already has that phase. Otherwise it stays put. Initial phases come from the high part of a seeded 32-bit linear congruential generator (see field.js). The seed sets noise only. There are no agents, templates, rewards, learning rules or interventions during a run.

## Pilot result

Seed 369 starts with 24.99% of neighboring pairs within one phase. At tick 800 that reaches 99.83% against a shuffled expectation of 25.00%. Exact agreement falls to zero. Every site advances, so all phase differences are preserved and the entire field repeats every 12 ticks. The test suite checks the return directly.

All nine pilot seeds show 100% activity by tick 1000. This is a limitation for open-ended evolution. The apparent motion can be a fixed pattern rotating through colors. Spatial order here supports no claims about life, learning, intelligence or consciousness.

We count each undirected edge once, including seams. Near means circular distance zero or one. For phase counts c and N sites, shuffled agreement is sum of cᵢ(cᵢ−1) divided by N(N−1). For near, add twice the sum of cᵢ cᵢ₊₁ to the numerator, wrapping at twelve. This is an analytic expectation conditional on the histogram. It supplies no significance test. Activity is the fraction changed on the last tick. Pilot seeds were chosen for exploration and near was added after inspecting exact matches.

## Reproduce with Node.js 22 or newer

- Run `node --test` for the independent transition check, controls and recurrence.
- Run `node experiment.js` to reproduce pilot.csv on stdout.
- Export a snapshot in the viewer, then run `node experiment.js path/to/snapshot.json` for exact replay through tick 100000. This recomputes from the seed using the same engine and compares the entire state and metrics. It does not authenticate authorship.
