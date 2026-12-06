# Starnet Codex: Scenes & Doors (The Level Axiom)

> **Axiom:** A Starnet level is a graph of **scenes**, entered and exited exclusively through **foothold transitions**. A foothold is simultaneously a safe outpost and a **door** — and hacking one open is the act of moving to the next room.

This is the structural spine of the whole game. It reconciles the roguelike instinct to have discrete, legible "rooms" with the graph topology Starnet actually wants, and it dissolves the tedium that plagued the legacy Cytoscape sprawl.

---

## 1. The Analogy, and Where It Parts Ways

A Starnet network is *like* a NetHack dungeon, but the mapping is graph-theoretic, not rectilinear:

| NetHack / Roguelike | Starnet |
|---|---|
| Rooms delimited by **walls** | Scenes delimited by **footholds** |
| Exits are **doorways** on a grid (NSEW) | Exits are **foothold-gate edges** in a graph |
| You walk through a door | You **hack** a foothold to pass |
| Room shape is a rectangle on a grid | Scene shape is an **arbitrary sub-graph** |
| Fog reveals as you explore | Fog reveals **per scene**, gated by footholds |

The critical difference: **a room's boundary is not its geometry — it's its doors.** Because the boundary is defined by footholds rather than a shape, a scene can be any topology at all: a fan, a loop, a dense cluster, a chain. The player reads rooms by their doors, exactly as a roguelike player reads rooms by their walls and exits.

---

## 2. The Three Structural Elements

```
        ┌─────────────────────────────────────────────┐
        │  SCENE: "The Auth Proxy Interlock"          │
        │  (a bounded sub-graph of nodes)             │
        │                                             │
  ──────┤  [proxy] ──► [token-issuer] ──► [policy]   ├──────
  DOOR  │       ╲           │                        │ DOOR
 (foothold)     ╲          ▼                        │ (foothold)
        │        ╲──► [vault]                        │
        └─────────────────────────────────────────────┘
```

1. **Scene:** A bounded sub-graph of nodes forming a discrete interaction scene — a loot room, a puzzle machine, a dark labyrinth. Self-contained logic; its own fog; its own machine to work.
2. **Door (Foothold Transition):** The only way in or out of a scene. A foothold node is both a **safe outpost** and a **doorway**. Breaching it is the act of moving to the next room.
3. **The Interstitial Dark:** The unmapped space beyond an unbreached door. Fog-of-war is defined *structurally* — it is "scenes not yet entered," not a radius around the player.

---

## 3. Why This Solves Real Problems

1. **Kills the undifferentiated sprawl.** No more clicking 20 identical dots hoping one is interesting. Every scene is *loaded with meaning by construction* — it exists to be a room.
2. **Makes rooms legible regardless of shape.** The player never needs to parse the topology to know where the boundaries are; the doors are the boundaries. Any sub-graph shape reads as one room.
3. **Gives the fog-of-war radius a principled rule.** Footholds reveal their scene's interior sub-graph; the dark is the unentered scenes. That's a rule, not an arbitrary distance.
4. **Splits the engine into two clean concerns.** You are no longer pathfinding across one giant graph. You **tack locally within a scene** (tether exploration), and you **transition between scenes** (breach-gates). Local navigation and macro progression stop fighting each other.
5. **Provides a natural data structure.** The level is a *scene graph*: scenes contain node sub-graphs; a separate edge layer links scenes through foothold-gates. This is the shape the future generator must emit — pinned down here before architecture-astronaut impulses can grow.

---

## 4. How It Composes With the Other Beats

- **Monty Hall Hub:** A scene whose *only* contents are doors — a hub foothold radiating N unbreached foothold-gates into unmapped scenes. Pick a prize door; the interior is dark until you breach it.
- **Fog of War:** "Scenes not yet entered." A foothold illuminates its own scene; the inter-scene dark stays dark until a door is breached.
- **Expansion / Settlement Cadence:**
  - **Expansion = tacking *within* a scene** (tether through the sub-graph, dark-labyrinth feel).
  - **Transition = breaching the exit door** (the hold-to-sustain commitment).
  - **Settlement = working the *new* scene's machine** (puzzle, loot, story interlude).
- **Privilege Escalation:** Applies *within* a scene at meaningful machines. Doors (footholds) are the escalation gate between scenes.

---

## 5. The One-Line Summary

> **Starnet is a roguelike built from rooms-with-exits — except the rooms are arbitrary graph shapes and the doors must be *seized* rather than merely walked through.**

---

## Cross-References

- `docs/codex/mycelial-presence.md` — the player *is* the network graft; scenes are the territory that graft colonizes.
- `docs/codex/alien-hybrid-shunt.md` — the sensory translation layer that renders scenes as rooms at all.
- `docs/codex/cognitive-exploits.md` — the munitions used to *seize* doors and subvert scene machines.
- `docs/dev-sessions/2026-12-03-0005-tether-foothold-redesign/spec.md` — the prototype that established footholds and tethers as the traversal primitive.
