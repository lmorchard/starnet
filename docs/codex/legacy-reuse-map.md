# Starnet Codex: Legacy Reuse Map

> **Purpose:** a hardnosed Keep/Kill inventory of legacy Starnet, keyed to one question only — **does this serve emergent-consequence simulation?** (See [Reactive Substrate](reactive-substrate.md).) Written so the next prototype session has an unambiguous import list and does not re-litigate what to save.

**Governing principle:** the *substrate* is worth keeping and re-pointing. The *game glued to it* is sediment. Kill your darlings.

---

## 1. KEEP — Load-Bearing For Rooms

The genuinely useful core is only a few hundred lines. These modules carry the whole puzzle load.

### `js/core/node-graph/operators.js` — keep 8 of ~17 operators
Eight operators cover essentially every machine in the scene roadmap:

| Operator | What it gives a puzzle | Scene that needs it |
|---|---|---|
| `all-of` / `any-of` | AND / OR gates — the breadboard | Auth Proxy Interlock |
| `invert` | Signal negation — the fail-open/fail-closed flip | Auth Proxy Interlock |
| `relay` (+ `filter`) | "reports to" / "forwards unless corrupted" | Audit Blackhole |
| `flag` | "something happened → remember it" | Audit Blackhole |
| `watchdog` | Deadman switch — heartbeat suppresses, silence arms | Lease expiry |
| `clock` / `delay` / `counter` | Timing primitives — periods, debounce | Any sequenced machine |
| `timed-action` | The held-breach lifecycle | Tether/foothold core |

**Defer:** `cascade`, `latch`, `tally`, `report`, `regrade`, `debounce`, `sweep-cascade`. Keep the code; do not build new content on them until a scene needs one. `report` survives as a *generic* "on message → ctx-call"; its security-monitor wiring does not.

### `js/core/node-graph/conditions.js` — keep whole (~95 lines)
`node-attr`, `quality-gte`/`eq`, `all-of`/`any-of`/`not`, `no-active-timed-action`. Tiny, complete, no baggage.

### `js/core/node-graph/effects.js` — keep whole (~86 lines)
Eleven declarative effects: `set-attr`, `toggle-attr`, `set-node-attr`, `emit-message`, `quality-set`/`delta`, `ctx-call`, `log`, `log-template`, `reveal-node`, `enable-node`. Complete and small.

### `js/core/node-graph/traits.js` — keep the MECHANISM, kill the CATALOG
- **Keep:** `registerTrait` / `resolveTraits` and the composition rules (attrs last-wins, operators concatenated, actions merged by ID). ~60 lines of ECS hook.
- **Kill:** the legacy trait *bodies* — `graded`, `hackable`, `lootable`, `darknet`, `security`, `audited`, `trapped`, `encrypted`, `volatile`, `hardened`, `finesse-access`. This catalog is the legacy game's vocabulary. New node types get **new, few, clean traits**.

### `js/core/node-graph/triggers.js`, `message.js`, `types.js` — keep
The `when → then` reactive glue, the message shape, and the type definitions. Small, foundational.

### `js/core/node-graph/mini-network.js` — keep the PATTERN
"Wrap a `NodeGraphDef` in gateway+WAN, connect to external ports." This is almost exactly the Lab fixture shape. ~100 lines.

---

## 2. KEEP — Tooling (Not Puzzle)

- **`scripts/lib/headless-engine.js`** — `tick()`, action dispatch, serialization, cross-run isolation. Non-negotiable for agent-legibility and the balance loop.
- **`scripts/playtest.js`** + **`scripts/bot/`** — the measurement infrastructure for declared-vs-measured scene costing.
- **`js/rng.js`** — seeded Mulberry32, 5 named streams. A proven pattern; reproduce it.
- **`js/ui/node-glyphs.js`, `js/ui/ice-glyphs.js`** — pure, testable geometry consumed by both live UI and preview. The seed of the semantic node-silhouette vocabulary.
- **Strudel audio** (`js/audio/strudel/`) — already agreed. Reactive code-based music.
- **`data/biomes/corporate-pieces.js` format** — the *format* (`NodeGraphDef`, external ports, triggers) is worth a look. **The contents are soup.**

---

## 3. KILL — Loudly, No Sentiment

| Target | Why |
|---|---|
| **The alert ladder entire** — `recordMonitorAlert`, `coolGrid`, monitor→relay→report chain, `noiseInterval`, heat decay | The trace-fuse burn model replaces it. Bureaucracy, not physics. |
| **Card combat** — `combat.js`, card draw, auto-burn, coherence, exploit decks | The ponderous grind. Exploits are *ammunition*, not a hand. |
| **Cytoscape + `graph.js` force layout** | The hairball. Scenes want intentional layout, not spring physics. |
| **`data/biomes/*` set-piece CONTENTS** | Hand-authored pieces wired with the old trait vocabulary. Format worth peeking; contents are not reused. |
| **Legacy action templates** — `sweep`, `xploit`, `dump`, `fetch`, `mine`, `sniff`, `replay` | Bound to legacy node semantics. Keep `ACTION_TEMPLATES` as a *pattern*; author new verbs. |
| **`traits.js` catalog bodies** | See §1 — keep the resolver, discard the vocabulary. |

---

## 4. The Sizing (The Good News)

The reusable core is roughly **~1,200 lines** of well-separated modules: operators (8), conditions, effects, triggers, message, types, rng, headless-engine, mini-network. Everything else is either tooling you re-import or legacy game you discard.

`operators.js` (25 KB) and `traits.js` (11 KB) *look* heavy, but the load-bearing part of each is a few hundred lines. **You are not rebuilding a simulation — you are re-pointing a small reactive engine at a new vocabulary of nodes.**

---

## 5. The First New Artifact: A Clean Trait Vocabulary

The concrete next step this map points at — author new traits from the *kept* operators, small and composable:

- `source` — emits a signal (token lease, heartbeat) on a period.
- `gate` — passes or blocks a flow based on an input condition.
- `sensor` — reacts to player/system events, emits a signal.
- `vault` — holds a payload; drainable.
- `anchor` — can host a resident foothold (the doorway property).

Each is a handful of attributes plus one or two of the kept operators. **If a new node type needs a new operator, that is a signal** — recombine what exists first (see [Reactive Substrate §3](reactive-substrate.md)).

---

## Cross-References

- `docs/codex/reactive-substrate.md` — the hypothesis this map serves.
- `docs/codex/scenes-and-doors.md` — what the kept physics runs inside.
- `docs/codex/generation-layers.md` — Layer 2 scenes are built from the kept substrate.
