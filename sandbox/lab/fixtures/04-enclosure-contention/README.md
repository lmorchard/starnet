# Lab Fixture 04 — Enclosure Contention

## What this proves

The **node-contention** model from `docs/codex/ice-enclosures-and-tendrils.md` and
the **Sweeper** type from `docs/codex/ice-taxonomy.md`, in isolation.

Core claim under test:

> **Connections are passive; nodes are active. Contact = co-occupation of a node.**
> ICE is *tamed digital slime mold* lodged at a single **enclosure**, casting a
> **Sweeper** tendril that cycles fixed paths through its subnet.

## The scene (deliberately small)

A tiny subnet behind a router boundary, with one ICE enclosure and a 3-path sweep
cycle you can *watch*:

```
  [ WAN / ingress ]
        |
     [ dmz-rtr ]  ← boundary; sweep does not cross it
        |
        +------ route:  ● ── ● ── ● ── [ target foothold ]
                              ▲
                              │  a sweep path passes through here on a clock
                        [ ICE enclosure ]
```

- **Player goal:** establish a foothold on the target anchor, past the sweep.
- **ICE:** one enclosure, one tendril, cycling paths A → B → C → repeat.
- **Contact:** your tether co-occupying a node the tendril currently occupies.

## The verbs (matching the codex)

- **Time** — dash a node while the sweep is elsewhere.
- **Reroute** — take a branch the sweep does not cover.
- **Sever** — cut the tendril at a node it occupies; it must re-cast from home
  (which **resets the cycle to path A** — a known state, at a cost).

## What is explicitly NOT here

Per the implementation discipline in the taxonomy: **no Lance, no Hydra, no
Stalker, no migration, no Spawner.** One ICE type. If the Sweeper isn't legible
and fun, stop and fix legibility before adding anything.

## Behavior notes

- The sweep **dwells** on each node briefly (slow enough to read the pattern,
  fast enough to punish dithering).
- The enclosure is **revealable** — once the player has seen the tendril reach
  a node, the enclosure's location highlights, so the two-way race has a target.
