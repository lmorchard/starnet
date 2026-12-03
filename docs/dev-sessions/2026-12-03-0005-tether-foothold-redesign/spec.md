# Starnet Redesign: Tether, Foothold & Spatial Intrusion Spike

- **Date:** 2026-12-03
- **Status:** Exploratory Spike & Prototype Complete (`sandbox/tether-prototype/`)
- **Key Concepts:** Qix-style territorial intrusion, Flatland orbital presence, Foothold vs. Exposed Tether mechanics, Physical Trace Fuse, Two-handed tactile controls.

---

## 1. Problem Statement & Diagnosis

Starnet had evolved into a sophisticated, heavily engineered simulation (composable atom traits, signal routing, Mulberry32 PRNG streams, multi-sensor alert ladders, automated bot census, and Strudel audio engines). However, playtesting revealed two persistent friction points that sapped the moment-to-moment excitement:

1. **The Ponderous Card-Combat Grind:**
   Resolving attacks via card-draw probabilities, coherence auto-burns, and static menu choices felt like bureaucratic tax accounting while an abstract timer ticked. It lacked the kinetic, twitchy thrill of breaching a live corporate network under tension.
2. **The Graph Hairball (Cytoscape Layouts):**
   Force-directed spring layouts (Cola / Fruchterman-Reingold) produced an unreadable "bowl of neon noodles." The player could not visually read boundaries, chokepoints, supply lines, or architectural context. Graphs are not floorplans; without semantic zoning, every node looked identical until clicked.
3. **The Abstract Global Trace:**
   A generic 45-second trace timer made geography meaningless. Being 1 hop away from the WAN entry carried the same clock pressure as being 12 hops deep behind hardened firewalls.

---

## 2. Core Breakthroughs & Conceptual Model

### A. The "Flatland" Perspective (Orbital Presence vs. Point-Contact)
Drawing from Edwin Abbott's *Flatland*:
- **The Network is 2D:** ICE daemons, security monitors, and data conduits live inside the plane of the routing table. They must traverse edges and dwell on nodes.
- **The Decker is 3D (Orbital):** The player drifts above the network plane. When passive, the decker has zero cross-section in Flatland—invisible to 2D sensors.
- **Intrusions are Intersections:** Touching a node or extending a line punches a cross-section down through the plane. That intersection is physical, detectable, and vulnerable to 2D entities.

### B. Footholds vs. Exposed Tethers (The Qix Model)
- **Anchors / Footholds (Safe Ground):**
  - Only specific hardened nodes (Routers, Gateways, Hubs) can host a resident rootkit / foothold.
  - Communication between established footholds is encrypted, quiet, and **invisible to ICE**.
  - Footholds act as sensor outposts, clearing the fog of war for their local cluster/subnet.
- **Conduits / Open Ground:**
  - Intermediate switches, optical trunks, and junction pips cannot host footholds; they are "open space."
- **The Exposed Tether (The "Stix"):**
  - Reaching out to probe or compromise unmapped nodes stretches an **exposed, live, humming conductor** from the nearest foothold across the open conduits.
  - While extended, the wire is unencrypted and vulnerable.
  - Siphoning loot or breaching a new anchor requires holding this line open.

### C. ICE as Node-Dwelling Daemons (Not Wire Patrols)
- **ICE does not live in wires.** Data packets ride the wires; ICE daemons run in memory tables on **nodes**.
- ICE migrates from node to node along conduits and **dwells on a node** for a variable duration (e.g. 4–7 seconds), projecting an active scanning halo.
- **Detection Trigger:** If ICE migrates onto *any* node currently traversed by an active exposed tether, or if a tether is cast through a node where ICE is already dwelling: **TRACE TRIPPED!**

### D. The Trace as a Physical Burning Fuse
- Replacing the abstract global timer with a **spatial burndown**:
  - Upon detection, a searing red trace burns backwards along the exposed tether and into your connected footholds toward the WAN gateway.
  - Geography *is* defense-in-depth: a deep, branching foothold tree buys time; a short, direct line is deadly.
  - **The Cut-Out / Scuttle:** The player can deliberately detonate/sever a forward foothold (`scuttle <id>`) to amputate the circuit, killing the incoming trace before it burns back to the decker's WAN gateway.

### E. Two-Handed Tactile Control (Unreal Tournament Cadence)
- **Primary Hold (Right Hand / Hold `Enter` or Mouse-Down):**
  - Issuing `foothold` or `drain` primes the operation.
  - The player must physically **press and hold `Enter` (or clamp the mouse button)** to conduct the circuit.
  - Progress rings wind up on the CRT display in real-time. Releasing the key/button instantly snaps the tether back to the nearest safe foothold.
- **Alt-Fire Countermeasures (Left Hand / Slam `Esc` or `Ctrl-C`):**
  - While holding `Enter` with the right hand, slapping `Esc` / `Ctrl-C` with the left hand fires a reactive secondary tool (e.g. **Chaff Burst**), blinding and scrambling ICE on the tethered nodes for 4 seconds without breaking the primary hold.

---

## 3. Working Sandbox Spike

A clean, self-contained prototype was implemented in the workspace:
`projects/starnet/sandbox/lab/fixtures/01-tether-foothold/` (browsable via the lab runner at `sandbox/lab/`)
- `index.html`: Vector CRT display pane + parallel TUI Decker console.
- `prototype.js`: 2D Canvas vector renderer (phosphene bloom, CRT scanlines, dynamic glyphs) + simulation state + command parser.
- `README.md`: Architecture notes for the sandbox.

### Verified Gameplay Slice
In the sandbox prototype:
1. Ingress at `gw` (Foothold).
2. Cast tether to `dmz-switch` (Conduit / Open ground) → radar ping reveals `rtr-core`.
3. Stretch tether through `dmz-switch` into `rtr-core` (Anchor).
4. Initiate `foothold rtr-core`, hold `Enter` down to burn the rootkit while ICE-01 audits the subnet.
5. Pop alt-fire Chaff (`Esc`) when ICE approaches the line to scramble its scanner.
6. Complete breach → `rtr-core` becomes a Foothold, tether retracts, and corporate sector (`corp-cable`, `corp-ops`, `sec-mon`, `vault`) blooms out of the fog of war.
7. Stretch tether to `vault`, hold `Enter` to `drain vault` (¢5000), tether snaps back automatically upon completion.

### Input Symmetries Verified
- **TUI Speed:** Full Tab-autocompletion for verbs and revealed node IDs.
- **Mouse GUI:** Left-click to deploy tether; Left-click-and-hold to breach/drain; Right-click to sever line.
- **Headless / Agent Bridge:** Exposed on `window.starnet` (`command()`, `startHold()`, `releaseHold()`, `altFire()`, `getState()`, `getLogs()`), with discrete tick-friendly state.

---

## 4. Next Horizons & Open Questions

1. **Virtual Microservice Set-Piece Puzzles:**
   - Replacing physical machinery with software systems: e.g. **Ingress Proxy + Token Issuer** (corrupting or revoking auth tokens flips the gateway proxy into emergency fail-open bypass).
2. **Live Packet Bus Visualization:**
   - Rendering visible packet pips crawling along active conduits, paired with a TUI `sniff <conduit>` command for inspection and replay attacks.
3. **Semantic Node Glyphs:**
   - Distinct vector silhouettes encoding role: Hexagons (Anchors), Diamonds (Conduits), Inverted Triangles (Token/Auth Issuers), Slit-Gates (Firewalls/Proxies), Faceted Octagons (Vaults/Databases).
4. **Procedural Assembly of Hand-Authored Archetypes:**
   - Shifting generation from random node soup to snapping together 3–4 hand-designed sector modules (The Gated Ingress, The Blind Labyrinth, The Honeypot Carousel, The Open Bullpen).
