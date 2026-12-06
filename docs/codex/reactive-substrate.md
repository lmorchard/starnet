# Starnet Codex: The Reactive Substrate

> **The hypothesis:** *A reactive dataflow system is the right substrate for hacking "physics," because it lets consequences play out as emergent effects of player and entity actions rather than being scripted per-event.*

This is the load-bearing wall of Starnet. The legacy codebase both **proves** it and **buries** it. Stating it plainly is what separates the good idea from the soup it grew over.

---

## 1. The Hypothesis, Stated Clean

Starnet is not a game about *clicking a node and rolling an outcome*. It is a game about **arranging a machine so that the outcome you want happens as a consequence of the arrangement** — the way a real exploit works by finding the failure state that the system's own dependencies produce.

A reactive dataflow substrate delivers exactly that:

- **Nodes are components.** Small, composable behavior bundles (a source, a gate, a sensor, a vault).
- **Edges are wires.** Messages travel them; the topology *is* the machine.
- **Operators are the physics.** `all-of`, `any-of`, `invert`, `watchdog`, `relay`, `delay` — small, pure, combinable rules.
- **Consequences emerge.** Nobody scripts the *effect*; the wiring produces it.

---

## 2. The Proof (From The Legacy Code)

The reactive engine already ran, in `js/core/node-graph/`. The proof that it works is the **IDS corruption example**:

> An `ids` node relays alert messages to a `security-monitor` via a `relay` operator with `forwardingEnabled`. Corrupting the IDS sets `forwardingEnabled: false`. From that moment, alerts simply **never arrive** at the monitor.

Note what did *not* happen: **nobody wrote `if (idsCorrupted) suppressAlert()`.** No special case exists. The alert stops arriving because the *topology's forwarding was gated*. That is a consequence emerging from wiring — the exact thing the hypothesis claims.

The legacy game's alert ladder was built this way and *behaved correctly*. The mechanism was sound. What was wrong was the **content**: it modeled bureaucratic protocol passing (monitor → relay → report → ladder-count → trace) instead of circuit puzzles. The engine was pointed at paperwork.

---

## 3. What "Buried" Looks Like (The Failure Taxonomy)

The hypothesis is easy to lose. It hides under recognizable symptoms:

1. **Protocol bureaucracy instead of circuits.** Nodes that exist to pass messages up a hierarchy (report → accumulate → escalate) rather than to *gates and sources* the player reasons about.
2. **Content-level traits instead of composable ones.** A trait that encodes a whole game concept (`darknet`, `security`, `lootable` as monolithic bundles) instead of a small behavior that recombines.
3. **Per-event scripting.** Adding an `if` for each case rather than expressing the case as a wiring the physics naturally handles.
4. **Atom sprawl.** Growing the operator count instead of recombining the operators you have.
5. **The substrate argument happening implicitly.** The system "is" the design, so nobody can point at the physics and say what it promises.

---

## 4. Why It Lends Itself To Discovered Solutions

This is the gameplay payoff, and the reason the substrate is worth its cost:

> **A foundational physics lets players derive solutions you never scripted.** Once they apprehend the world's rules, they can predict consequences in their head and test hunches against the machine. Multiple solutions aren't *designed* — they're *discovered*.

When the rule set is **small enough to hold in mind** and **rich enough to combine**, players begin to *anticipate*:

- *"If I revoke the token lease, the proxy's cached session should expire and fail open."* — a prediction from apprehended rules, testable by experiment.
- *"I can't crack the monitor, but I can starve its audit source, so it has nothing to react to."* — a solution the designer never authored.
- *"If I loop the packet filter, the ICE takes the bait and I walk through."* — emergent from the interaction of two machines, not scripted on either.

This is the *Creeper World* / *Factorio* / *Baba Is You* / *Invisible, Inc.* quality: a legible, combinatorial rule-set that rewards understanding over memorizing the designer's intended path. **It is only possible when the substrate is a physics, not a lookup table.**

---

## 5. The Test (How To Know A Set Piece Is Good)

A set piece is working when:

1. **Its behavior emerges from its wiring** — you can describe it as components + edges, not as a scripted sequence.
2. **Its consequences are predictable by reading the graph** — a player can look at `power → gate → vault` and foresee what severing an edge does.
3. **It has more than one solution** — because the physics allows approaches the author didn't enumerate.
4. **It is small** — the Auth Proxy Interlock is ~5 nodes and 3 operators, because you're wiring components, not writing systems.

If a set piece needs a scripted special case to work, it is failing the test — the physics should carry it.

---

## 6. The Ruling On Adjacent Questions

**"Is this ECS?"** — Partially, and it doesn't matter. `traits.js` is a *component layer*; `operators.js` is a *system layer*. The difference from classic ECS is the **message-passing over graph topology** — which is precisely what a puzzle machine needs. Adopt a general ECS only when you find yourself hand-writing entity queries (a renderer/renderer-shaped need), not for the puzzle simulation.

**"Should we retarget onto a real ECS engine?"** — No. Keep the ~1,200-line reactive core; it solves the problem you have. Rewriting a working consequence engine for architectural purity is the architecture-astronaut failure mode.

**"Does the strong hunch hold up?"** — Yes. The substrate earns its keep on four counts: consequences compose without special-casing; it's player-legible by construction; it makes set pieces small; and it matches the fiction (subvert the dependency, exploit the failure state).

---

## Cross-References

- `docs/codex/legacy-reuse-map.md` — the Keep/Kill inventory keyed to *this* hypothesis.
- `docs/codex/scenes-and-doors.md` — scenes are the rooms; the physics is what runs inside them.
- `docs/codex/scene-scenarios-roadmap.md` — the Ingress Proxy Interlock is the first set piece built *against* the real runtime, to test whether consequences emerge from wiring.
