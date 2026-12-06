# Starnet Codex: ICE Enclosures & Tendrils

> **Axiom (companion to [Scenes & Doors](scenes-and-doors.md), [Reactive Substrate](reactive-substrate.md), and [The Creeper World Rhyme](creeper-world-rhyme.md)):** ICE is not a roaming patrol. It is an entity **ensconced in a home node** — an **enclosure** — casting **tendrils** out through the network for sensation and action. The player is the same kind of thing. The game is a duel between two tendril-casters, and it resolves as **node contention**.

---

## 1. The Network Physics Law

> **Connections are passive. Nodes are active. Contact happens only on devices.**

This is the base law, and it is literally how Ethernet works:

- **Edges are dumb cables.** A tether and a tendril may traverse the *same* edge, in the same or opposite directions, **without interacting**. Transit is inert. Crossing on a wire means nothing.
- **Nodes are active devices.** The NIC and the host stack are where packets are received, inspected, and acted upon. Contact, detection, severing, and interception **all resolve at a node**, never mid-span.

In Starnet terms: **contact = co-occupation of a node.** Two entities are ghosts in transit and solid at rest.

---

## 2. The Symmetry: Both Sides Are Ensconced Entities

The player and ICE are the *same shape* of thing, which is what makes ICE fightable rather than merely avoidable.

| | Player (decker) | ICE |
|---|---|---|
| Home | WAN entry / **footholds** | A **home node** — its **enclosure** |
| Projection | **Tethers** across conduits | **Tendrils** cast for sensation/action |
| Vulnerable at | Exposed tethers, at the nodes they touch | **Its home node / its tendrils' nodes** |
| Neutralize by | Traced to the WAN root | **Breaching the enclosure** |
| Escape | Snap tether back to safety | Sever/withdraw a tendril |

Both cast from a root, both are vulnerable at the root, both can be denied by geography, both can be baited. **The same word — tendril/tether — signals the symmetry on purpose.**

---

## 3. The Crossing

The crossing is where the drama lives, and it is *at a junction node*, not on a span.

```
                    [ ICE enclosure ]
                          |
                     (north-south tendril)
                          |
                          ▼
 [foothold] ──── ● ──── ● ──── ● ──── [ you, mid-tether, west→east ]
                  ▲
                  └─ CROSSING NODE: your west→east span and its
                     north→south span both terminate on THIS device
```

- Your tether is strung **west→east**, heading for a foothold it hasn't reached yet.
- The ICE's tendril is strung **north→south**, reaching down from its enclosure.
- They do not interact on the cables. They interact **at the node where both terminate**.

Because that node is a **junction**, "crossing" is the right word: the ICE's tendril passes north→south *through* a device your tether passes west→east *through*. Both entities hold a presence at that device simultaneously. **Contact.**

### What the crossing buys you, tactically

1. **It is observable and anticipatable.** You can watch a tendril snake toward a node on your route and know your tether will meet it there. It becomes a race of *timing*, not luck.
2. **It gives "sever" a precise target.** You sever a tendril **at the crossing node** — like cutting a span port on the switch where a tap lives. One device, one action, one consequence.
3. **Rerouting becomes real.** Your west→east tether can go *around* the crossing node — a different series of switches. The ICE's tendril has a fixed north→south reach; you choose whether to cross its path or slip past. **This is the tactical decision node contention creates.**
4. **Blind vs. lit crossings.** In the dark labyrinth (no line-of-sight reveal) a crossing is discovered only when your tether lands on a node the ICE already inhabits — **ambush**. In a lit sector you *see* the tendril coming — **chess**.

---

## 4. Enclosures: The Killable Home

Because ICE has a home, it can be **neutralized**, not just out-run.

- An **enclosure** is the node where an ICE instance lives and thinks.
- Locate it (via a tendril-trace, or via the packet bus), reach it, breach it — **that ICE instance stops mattering.**
- This is the "containment" victory from the [Creeper World page](creeper-world-rhyme.md), with a concrete target: *find the home, kill the instance.*

Enclosures raise the strategic question the roaming-patrol model could not: **do you dodge the ICE, or hunt its root?** Dodging is cheap and temporary; hunting is dangerous and permanent.

---

## 5. Tendril Verbs

The ICE's tendrils are its interface with the world, and every one is a surface you can act on:

- **Co-occupy** — the base case: your tether and its tendril share a node → contact → trace trips.
- **Sever** — cut a tendril at a node where it lives. The instance is **blinded** (loses that sensory reach) or **crippled** (must re-cast from its enclosure). Temporary; the root survives.
- **Divert** — feed the tendril **false sensation**: a decoy node, a honeypot, a spoofed telemetry flow. Its *attention* lands where you want. This is the **conserved attention budget** made literal — you spend the ICE's reach by feeding it bait.

And the player's mirror verbs:
- **Snap back** — withdraw a tether to safety before a tendril arrives.
- **Scuttle** — amputate a foothold to break a burn (see the trace-fuse model).

---

## 6. The Trace as a Two-Way Race

The trace is no longer a one-way countdown. **Both sides can trace the other's line to its root.**

- ICE traces **your tether** back toward your foothold → the burn.
- You trace **its tendril** back toward its **enclosure** → a hunt.
- Whoever reaches the other's root first wins that exchange.

That is a genuine feedback loop: the question is always *whose reach wins, and how do I make its root a target before mine is.* The central verb of combat shifts from **"avoid the ICE"** to **"out-position the tendrils."**

---

## 7. Consequences For The Model

- **ICE is no longer a free-floating hazard.** It has a home, a reach, and an attention budget — three things the player can attack.
- **Detection is deterministic and legible.** Contact = co-occupation of a node. No hidden rolls.
- **Graph topology matters more, not less.** Junction nodes are where paths intersect; intersections are the arena. The *span* is a corridor; the *node* is the fight.
- **The symmetric tendril/tether vocabulary** makes the whole system teachable in one sentence: *we both reach, we both root, we both bleed.*

---

## Cross-References

- `docs/codex/reactive-substrate.md` — consequences emerge from wiring; node contention is one such consequence.
- `docs/codex/creeper-world-rhyme.md` — antagonist-as-physics; ICE as a conserved attention budget; containment victory.
- `docs/codex/mycelial-presence.md` — the player-as-ensconced-entity this model mirrors.
- `docs/codex/scenes-and-doors.md` — scenes contain the enclosures and junctions where contention happens.
