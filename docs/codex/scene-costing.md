# Starnet Codex: Scene Costing (The Difficulty Budget)

> **Axiom (companion to [Scenes & Doors](scenes-and-doors.md) and [Generation Layers](generation-layers.md)):** Each scene archetype carries a **cost vector** — a multi-axis annotation of what it demands and what it pays out. A scene library scored this way lets the Layer 1 generator assemble runs against a **difficulty budget** rather than shuffling graphs by vibe.

---

## 1. Cost Vectors, Not Scores

A single "difficulty: 7" is a dead end. It cannot distinguish an **intense-but-quick** scene from a **slow-and-punishing** one — and those are entirely different beats. The cost must preserve the *shape* of the demand, which means a **vector**, not a scalar.

Each scene archetype is annotated on six axes:

| Axis | Question it answers | Loot Bullpen | Dark Labyrinth |
|---|---|---|---|
| **Reward** | What does the player get? | High (¢, ammo) | High (route to objective) |
| **Resource Demand** | What does it spend? | Medium (ammo, heat) | Low (patience, exposure) |
| **Time Pressure** | How much clock does it burn? | Low | High (long blind tack) |
| **Risk / Exposure** | How likely is detection? | Medium (audit daemon) | High (ICE is blind too) |
| **Cognitive Load** | How much thinking? | Low | Medium |
| **Gate Weight** | How much does it gate progress? | Optional (side branch) | Hard (chokepoint) |

---

## 2. Why a Vector Unlocks Multiple Budgets at Once

With a cost vector per scene, Layer 1 can satisfy **several budgets simultaneously** rather than optimizing one number:

- **Difficulty budget:** total run risk must land in [X, Y].
- **Pacing budget:** alternate high-pressure and low-pressure scenes — never three Dark Labyrinths in a row.
- **Economy budget:** total reward should scale with total resource demand, or the run feels trivial (too much reward) or unfair (too much demand).
- **Time budget:** sum the Time Pressure axis against a contract's target duration.

Layer 1 stops *inventing* content and becomes a **constrained assembler**: it selects from the hand-authored library to hit a target budget vector.

---

## 3. Difficulty Presets Fall Out for Free

Once scenes are costed, difficulty is just a target budget, not hand-tuned numbers:

| Contract | Risk budget | Time budget | Reward/Demand ratio |
|---|---|---|---|
| **Easy run** | Low | Generous | High (generous payout) |
| **Standard** | Medium | Standard | ~1:1 |
| **Black-site run** | High | Tight | Scarce (risk without mercy) |

You set *targets*; the assembler satisfies them. New difficulty tiers cost a row in a table, not a rebalance pass.

---

## 4. Declared vs. Measured Cost (The Balance Loop)

The real power: the existing **headless bot + census** can *measure* a scene's actual cost and feed it back to calibrate the declared vector.

- **Declared cost:** the human's guesstimate on the manifest entry.
- **Measured cost:** ticks-to-clear, ammo spent, detection events, wallet delta — gathered by running the bot through the scene across many seeds.

**Declared-vs-measured drift is the tuning signal.** Where a scene *plays* far harder than it was *costed*, you either retune the scene or fix the annotation. This closes the balance loop using infrastructure that already exists.

---

## 5. The Shipping Caveat (Don't Gold-Plate)

Start absurdly simple:
1. **Three axes declared by hand** (Reward, Risk, Pacing) as plain guesstimates on each Lab fixture's manifest entry.
2. **No measurement machinery** until there are ~6+ scored scenes.
3. Let both human instinct and bot runs refine the numbers over time.

The elaborate budget-solver is a *later* concern. The immediate win is simply annotating scenes so the concept is concrete — scoring lives on the scene catalog, not in prose.

---

## Cross-References

- `docs/codex/scenes-and-doors.md` — the level axiom (scenes as rooms, footholds as doors).
- `docs/codex/generation-layers.md` — Layer 1 assembles scenes; costing is how it decides *which*.
- `sandbox/lab/manifest.js` — where the `cost` block lives on each fixture entry.
