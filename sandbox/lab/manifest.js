# STARNET LAB // Fixture Manifest
# Lists isolated spikes, mechanics experiments, and set-piece prototypes.

export interface LabFixture {
  id: string;
  title: string;
  category: 'core' | 'set-pieces' | 'visuals' | 'legacy';
  description: string;
  path: string;
  status: 'active' | 'draft' | 'archived';
  spec?: string;
}

export const FIXTURES = [
  {
    id: 'tether-foothold',
    title: '01. Tether & Foothold Incursion',
    category: 'core',
    description: 'Qix-style territorial infiltration, spatial trace burndown, node-dwelling ICE, and two-handed hold/alt-fire controls.',
    path: '../tether-prototype/index.html',
    status: 'active',
    spec: '../../docs/dev-sessions/2026-12-03-0005-tether-foothold-redesign/spec.md'
  },
  {
    id: 'gated-proxy-token',
    title: '02. Ingress Proxy + Token Issuer',
    category: 'set-pieces',
    description: 'Virtual microservice interlock: revoke cryptographic leases or corrupt nonce pipelines to trigger emergency fail-open bypass.',
    path: '#',
    status: 'draft'
  },
  {
    id: 'packet-sniffer',
    title: '03. Live Packet Bus & Sniffer',
    category: 'core',
    description: 'Visual data frames sliding across conduits paired with a TUI Wireshark frame inspector and replay attack vector.',
    path: '#',
    status: 'draft'
  },
  {
    id: 'mycelial-overlay',
    title: '04. Mycelial Hyphae Shunt',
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
