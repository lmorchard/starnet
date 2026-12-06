# Starnet Codex: The ICE Taxonomy

> **Base rule (companion to [ICE Enclosures & Tendrils](ice-enclosures-and-tendrils.md)):** ICE is **tamed digital slime mold**. Wild slime mold forages freely — extending toward stimulus, reinforcing useful paths, retracting from dead ones, leaving a trail it avoids. "Tamed" means it has been **lodged**: its center of mass is pinned to an anchor (**enclosure**) by whoever installed it. The foraging physics underneath is untamed; the lodging is the leash.

Every ICE type below is a **constraint on that one base rule** — not a separate AI. New ICE is new *data*, not new *code*.

---

## 1. The Defining Constant

> **ICE has exactly one home. Always.**

This is what makes an ICE instance an ICE instance. It may move that home (one variant), but it never holds two simultaneously, and it never branches into a colony. Find the home, and you have found the whole organism.

### The Player Asymmetry
The player is the *opposite* shape:

| | Player | ICE |
|---|---|---|
| Homes | **Many** (WAN root + every foothold) | **Exactly one** (the enclosure) |
| Links between homes | **Invisible private mesh** (covert inter-foothold links) | None — one home, no mesh |
| Kill one home | **Amputation** — lose a limb, survive | **Death** — the instance ends |
| Kill the root | Death (WAN traced) | Death (enclosure breached) |

The player's power is **distribution**; the player's danger is **surface area** — every foothold is another root a trace can burn to. ICE's power is **unity**; ICE's danger is that its single home is a single point of failure. The two sides are mirrored trade-offs, not mirror strategies.

---

## 2. The Taxonomy

### Axis A — Reach Behavior (how the tendrils forage)

| Type | Behavior | What it threatens | How you counter it |
|---|---|---|---|
| **Sweeper** | Cycle a fixed set of paths: reach out, retract, reach a *different* path, repeat | **Predictable** coverage of a whole subnet | **Time** the gaps; **reroute** around it; **sever** to reset the cycle |
| **Lance** | One straight tendril to a fixed reach limit, hold, retract | Fast, **directional** — covers a *line* through the graph | Be **outside its reach**; **sever** to blind it |
| **Hydra** | N tendrils sharing one **total reach budget** | **Wide** coverage, but each arm short; adapts to your position | **Divert** an arm long to starve the others; **hunt the enclosure** while it is spread thin |
| **Stalker** | Does not fully retract — advances, backs up a step, explores adjacent branches **intelligently** | **Adaptive** follow; it tracks your trail | **Sever the trail behind you** (a verb only a trailing ICE creates); lead it into bait |

> Note the base-rule framing: a **Sweeper** is slime mold with its routes *capped*; a **Lance** is slime mold with branch count *capped at 1*; a **Hydra** is slime mold with an *explicit protoplasm budget*; a **Stalker** is slime mold *uncut*, doing what it actually does. Predictable ICE is **deliberately dumber slime mold**; unpredictability is the natural state you constrain when a scene needs readability.

### Axis B — Home Mobility (whether the center of mass travels)

| Variant | Behavior | The play it creates |
|---|---|---|
| **Fixed** | Home never moves | Find-and-kill. Simple, readable. |
| **Migratory** | Can **transfer its center of mass** along its own tendrils to a **compatible host** | Find-and-kill becomes a **race**. It flees your assault by lodging somewhere worse. |

**Migration rules (the design work is in the constraints):**
1. **Only to a compatible host** — a **host-grade** node (CPU-rich: workstation, compute blade, server). It **cannot** lodge on a plain router or switch — those are *traversal only*.
2. **Only along its own tendrils** — it can move only to a node its tendril currently reaches. No teleporting; it walks its own pseudopod.
3. **Migration is slow and exposed** — the center of mass in transit is the organism's most vulnerable state, the analog of the player's exposed tether. **That is your window.**

**Host-grade detection:** derive from a **`host` trait**, not an ad-hoc node field. A node is a valid ICE home **iff** it carries the `host` trait; routers and switches simply do not. This keeps the whole model as trait composition, consistent with the [Reactive Substrate](reactive-substrate.md).

### Axis C — The Rule-Breaker (reserved, late)

| Variant | Behavior | Status |
|---|---|---|
| **Spawner** | Grows a **second enclosure** — becomes distributed like a player | **Named, not built.** The campaign's escalation spine. |

The Spawner is the one ICE that **violates the defining constant**. Its whole terror is that it *stops being a single point of failure* — it starts to look like the player. Keep it rare, late, and unreachable until the base types are proven.

---

## 3. What Each Type Generates (The Counter-Verb Test)

A good ICE type isn't just a difficulty knob — it **adds a counter-verb**:

| ICE | New verb it demands |
|---|---|
| Sweeper | **Time** (schedule against a known cycle) |
| Lance | **Geometry** (position outside a known reach) |
| Hydra | **Divert / starve** (spend its budget on bait) |
| Stalker | **Sever the trail** (cut your own footprints) |
| Migratory | **Fence** (sever its migration routes to host-grade nodes, pin it, then kill) |

If a new ICE type doesn't demand a *new* verb, it's a reskin, not a type.

---

## 4. Consequence For Node Value

The migration mechanic gives nodes a **new strategic property**: **host-grade** (can anchor ICE) vs **traversal-only** (route only). A room full of workstations becomes dangerous *not for its loot but because ICE can relocate into it*. Compute nodes are strategically special the same way vaults are — the network's topology now carries value, not just its payloads.

---

## 5. Implementation Discipline (Read This Before Coding)

The taxonomy is **design intent**. The board is where legibility is won or lost — and stacked mechanics produce a hairball, which is the exact failure this whole redesign exists to escape.

> **Implement one ICE type at a time, in an isolated Lab fixture, and check whether the player can *read* it.**

**Progression order:**
1. **Sweeper, fixed home** — first and only type in `04-enclosure-contention`. Proves the cycle/patrol model and node contention. **Ship nothing else until this is legible and fun.**
2. **Lance** — adds directional reach; trivial once Sweeper's machinery exists.
3. **Hydra** — adds the shared reach budget; tests whether a global constraint reads in the TUI.
4. **Stalker** — the first type needing *new state* (trail memory). Do it last of the reach behaviors.
5. **Migratory home** — orthogonal axis; test after reach behaviors are solid, since it changes the *target*, not the sweep.
6. **Spawner** — reserved. Only when the base game is proven.

**If a type in isolation isn't legible, stop and fix legibility before adding the next.** Ambition lives in the codex; the prototype carries one instance at a time.

---

## Cross-References

- `docs/codex/ice-enclosures-and-tendrils.md` — the enclosure/tendril model and node-contention law.
- `docs/codex/creeper-world-rhyme.md` — antagonist-as-physics; the conserved attention budget.
- `docs/codex/reactive-substrate.md` — why ICE types are trait compositions, not separate systems.
- `docs/codex/scene-scenarios-roadmap.md` — where `04-enclosure-contention` sits in the build order.
