// STARNET LAB // Fixture Manifest
// Lists isolated spikes, mechanics experiments, and set-piece prototypes.
//
// Optional `cost` block on each fixture — a multi-axis difficulty annotation
// (see docs/codex/scene-costing.md). Guesstimates at this stage; refined later
// against bot/census measurements. Axes 0..3 (low..high):
//   reward    — payout value (credits, ammo, route access)
//   demand    — resources spent (ammo, heat, exposure time)
//   pressure  — time/clock pressure under which the scene is played
//   risk      — likelihood of detection / ICE contact
//   cognitive — how much thinking the scene demands
//   gate      — how hard it gates forward progress (0 = optional, 3 = chokepoint)

export const FIXTURES = [
  {
    id: 'tether-foothold',
    title: '01. Tether & Foothold Incursion',
    category: 'core',
    description: 'Qix-style territorial infiltration, spatial trace burndown, node-dwelling ICE, and two-handed hold/alt-fire controls.',
    path: '/sandbox/lab/fixtures/01-tether-foothold/',
    status: 'active',
    cost: { reward: 2, demand: 1, pressure: 2, risk: 2, cognitive: 1, gate: 2 },
    spec: '../../docs/dev-sessions/2026-12-03-0005-tether-foothold-redesign/spec.md'
  },
  {
    id: 'gated-proxy-token',
    title: '02. Ingress Proxy + Token Issuer',
    category: 'set-pieces',
    description: 'Virtual microservice interlock: revoke cryptographic leases or corrupt nonce pipelines to trigger emergency fail-open bypass.',
    path: '#',
    status: 'draft',
    cost: { reward: 1, demand: 1, pressure: 1, risk: 2, cognitive: 3, gate: 3 }
  },
  {
    id: 'packet-sniffer',
    title: '03. Live Packet Bus & Sniffer',
    category: 'core',
    description: 'Visual data frames sliding across conduits paired with a TUI Wireshark frame inspector and replay attack vector.',
    path: '#',
    status: 'draft',
    cost: { reward: 1, demand: 0, pressure: 1, risk: 1, cognitive: 2, gate: 0 }
  },
  {
    id: 'enclosure-contention',
    title: '04. Enclosure Contention (Sweeper ICE)',
    category: 'set-pieces',
    description: 'Node-contention model + the Sweeper ICE: one lodged enclosure casting a tendril that cycles fixed paths through its subnet. Thread a foothold past the sweep.',
    path: '/sandbox/lab/fixtures/04-enclosure-contention/',
    status: 'active',
    cost: { reward: 2, demand: 1, pressure: 2, risk: 3, cognitive: 2, gate: 3 },
    spec: '../../docs/codex/ice-taxonomy.md'
  },
  {
    id: 'mycelial-overlay',
    title: '05. Mycelial Hyphae Shunt',
    category: 'visuals',
    description: 'Bioluminescent vascular fungal overlay on the corporate silicon substrate; hyphal damage and scuttle amputation.',
    path: '#',
    status: 'draft',
    spec: '../../docs/codex/mycelial-presence.md'
  },
  {
    id: 'legacy-cytoscape',
    title: '99. Legacy Museum Engine (Cytoscape)',
    category: 'legacy',
    description: 'The antique 2024 turn-based card battler and force-directed graph. For historical contrast and museum loaner runs.',
    path: '../../index.html',
    status: 'archived'
  }
];
