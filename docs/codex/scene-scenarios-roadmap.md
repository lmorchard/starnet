# Starnet Codex: Next Practical Step — Hand-Crafted Scene Scenarios

> **Status:** Roadmap. The next bottom-up work is a batch of hand-authored scenes, each exploring new **node types** and **fine-grain encounters**. No generator. No new engine subsystems. Just rooms on the bench, built one at a time in the Lab.

---

## Why This Is The Next Step

Per [Generation Layers](generation-layers.md), the build order is: hand-author scenes → hand-wire structures → generate the arrangement. We are at step 1. Before any Layer 1 assembler can be meaningful, there must be a **library of known-good rooms** to assemble from.

Each scene should do at least one of two jobs:
1. **Prove out a node type** — a new machine role that the puzzle space needs.
2. **Prove out an encounter shape** — a fine-structure layout the player finds fun.

The scene costing annotation ([Scene Costing](scene-costing.md)) is attached as we go, so the library is *born scored*.

---

## Candidate Scenes To Build

### A. Node-Type Explorations
Each introduces one or two node roles and tests whether the puzzle reads clearly.

1. **The Ingress Interlock** *(already staged as fixture 02)*
   - Node types: **Ingress Proxy** (gate), **Token Issuer** (source), **Policy Engine** (interlock).
   - Question: does "subvert the source → gate fails open" read as a puzzle at a glance?

2. **The Audit Blackhole**
   - Node types: **Audit Agent** (log producer), **SIEM Sentinel** (consumer), **Ring Buffer** (chokepoint).
   - Question: can the player intuit that *flooding the producer* blinds the consumer without attacking the consumer directly?

3. **The Honeypot Carousel**
   - Node types: **Routing Switch** (divertible), **Mirror Cache** + **Fake Auth** (loop targets).
   - Question: does luring a roaming ICE daemon into a loop feel satisfying, and is the loop legible on the CRT?

4. **The Load-Balancer Flap**
   - Node types: **Health Checker**, dual **Gateway Proxies**, **Scheduler**.
   - Question: does inducing a failover to drag ICE attention away feel like a deliberate tactic rather than noise?

### B. Encounter-Shape Explorations
Each tests a fine-structure layout, independent of puzzle content.

5. **The Dark Labyrinth**
   - Shape: a chain of ping-dampened nodes with no line-of-sight reveal.
   - Question: does blind hop-by-hop tacking stay tense without being tedious? How long before it should end?

6. **The Loot Bullpen**
   - Shape: a fan of 4–6 fragile, non-foothold servers radiating from one anchor.
   - Question: is a pure speed-and-greed sweep fun? What's the right ICE interference?

7. **The Monty Hall Hub**
   - Shape: one hub foothold with 3–5 unbreached doors, each leaking indirect telemetry only.
   - Question: can the player make a *meaningful* guess at what's behind each door from breadcrumbs alone?

---

## The Per-Scene Loop (Bench Discipline)

For each scene:
1. Author it as a Lab fixture (interior sub-graph + node types + any new verbs).
2. Verify every node lies on an active signal path; any gate is solvable.
3. Attach a `cost` block (guesstimate the six axes).
4. Play it by hand — keyboard and mouse.
5. Run the bot through it once the headless harness reaches it; note declared-vs-measured drift.
6. Log what node type or encounter shape it proved (or falsified).

---

## What We Are Not Doing Yet

- No Layer 1 generator.
- No Layer 2 element-recombination.
- No scoring solver or budget optimizer.
- No new engine subsystems unless a *specific scene* proves one is missing.

The whole point is to **discover the node vocabulary and encounter shapes empirically**, in a run of hand-built rooms, before committing a single line of generation code.

---

## Cross-References

- `docs/codex/scenes-and-doors.md` — scenes as rooms, footholds as doors.
- `docs/codex/generation-layers.md` — why hand-authoring precedes generation.
- `docs/codex/scene-costing.md` — the cost annotation each new scene carries.
- `sandbox/lab/manifest.js` — where new scenes register.
