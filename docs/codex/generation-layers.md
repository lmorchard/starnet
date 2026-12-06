# Starnet Codex: Generation Layers

> **Axiom (companion to [Scenes & Doors](scenes-and-doors.md)):** A Starnet network is generated in **two independent layers** — the **gross structure** (a graph of scenes connected by foothold-gate edges) and the **fine structure** (each scene's interior sub-graph). Each layer has its own grammar, its own validation, and its own difficulty knobs. Generate them separately, or the gen produces hairballs.

---

## 1. The Two-Layer Model

```
LAYER 1 — GROSS STRUCTURE (the scene graph)
  A tree/graph of scenes connected by foothold-gate edges.
  Grammar: chapter outlines. Pacing, branching, gating.

     [ENTRY]──►[HUB]──┬──►[SCENE A]──►[SCENE C]──►[VAULT]
                      ├──►[SCENE B]
                      └──►[SCENE D]

LAYER 2 — FINE STRUCTURE (scene interiors)
  Each scene is its own bounded sub-graph of nodes.
  Grammar: room contents. Puzzle machine, loot cluster, labyrinth.

     SCENE A interior:
        [proxy]──►[token-issuer]──►[policy]
             ╲        │
              ╲       ▼
               ╲──►[cache]
```

---

## 2. Layer 1 — Gross Structure (The Dungeon Layout)

- **What it decides:** how many scenes exist, how they connect, where the doors are, which routes gate the objective, where optional branches offer loot.
- **Grammar shape:** a rooted graph with typed gate edges — Monty-hall hubs (N unbreached doors), linear chokepoints, optional side-branches, a terminal objective scene.
- **Knobs:** scene count, branching factor, depth, dead-end ratio, gate-difficulty curve.
- **Validation:**
  - Connectivity — every scene reachable from entry.
  - No orphan doors — every foothold-gate leads somewhere.
  - Guaranteed path to the objective.
  - Optional-branch ratio within bounds.
- **Analogy:** *Dungeon Generation* — the level's bones.

---

## 3. Layer 2 — Fine Structure (The Room Contents)

- **What it decides:** the internal node sub-graph of a single scene, and which set-piece archetype (or blend) inhabits it.
- **Grammar shape:** pick a hand-authored archetype (Auth Proxy Interlock, Honeypot Carousel, Loot Bullpen, Dark Labyrinth, Audit Triad) and instantiate it with parameters.
- **Knobs:** which archetype, node count, ICE presence, reward tier, puzzle-gated vs. freeform.
- **Validation:**
  - Every node lies on an active signal path (guard against the legacy "dead puzzle element" anti-pattern).
  - Any gating puzzle is solvable from the entrance foothold.
  - Foothold count within scene limits.
- **Analogy:** *Room / Encounter Generation* — the level's flesh.

---

## 4. Why the Split Matters

1. **Separately testable.** Validate gross structure (is the scene graph connected and correctly gated?) without generating a single interior node. Unit-test an archetype interior in the Lab fixture without referencing the macro graph at all.
2. **Separately tunable.** Difficulty *pacing* lives at Layer 1 (how deep, how punishing the gates). Difficulty *moment-to-moment* lives at Layer 2 (how nasty this scene's puzzle is). Two clear dials instead of one muddled one.
3. **Hand-authored set pieces slot in cleanly.** Because Layer 2 is "instantiate an archetype," a hand-built scene is *just another generator* at the fine layer. Hand-author ten great rooms; let Layer 1 arrange them — exactly the bottom-up path.
4. **Diagnoses the legacy failure mode.** The old generator was implicitly trying to do both layers at once — placing nodes, wiring them, *and* hoping emergent structure appeared. It produced hairballs because fine structure had no bounded "room" to live in. Now rooms are first-class at Layer 1, so Layer 2 always generates *into a container.*

---

## 5. The Build Order (Bottom-Up, Deliberate)

Ties directly to the Game Lab workflow:

1. **Hand-author 3–4 scene interiors** as Lab fixtures (`02-gated-proxy-token`, `04-honeypot-carousel`, …). No generator — just instances.
2. **Hand-author 2–3 gross structures** by hand-wiring those scenes into a scene graph: a tutorial run, a hub-branch run, a deep run.
3. **Only then,** write a **Layer 1 generator** that *arranges* the hand-authored Layer 2 scenes. This is mostly graph-shuffling + pacing, and it is tractable *because* the rooms are already known and validated.
4. **Much later — if ever —** a **Layer 2 generator** that recombines archetype *elements*. This is the risky, architecture-astronaut-prone step, and it is last for a reason.

> **Rule of thumb:** Generate the arrangement before you generate the rooms. Arranging known-good rooms is a solved puzzle; generating good rooms is a research project.

---

## Cross-References

- `docs/codex/scenes-and-doors.md` — the level axiom this companion builds on (scenes as rooms, footholds as doors).
- `docs/codex/mycelial-presence.md` — the territory the graft colonizes, scene by scene.
- `docs/codex/cognitive-exploits.md` — the munitions used to breach doors and subvert scene machines.
