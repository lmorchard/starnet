// Starnet // Lab Fixture 04 — Enclosure Contention
//
// Proves the node-contention model + the "Sweeper" ICE type in isolation.
//
// Core law under test:
//   Connections are PASSIVE. Nodes are ACTIVE.
//   Contact = co-occupation of a node (tether ∩ tendril presence).
//
// ICE is "tamed digital slime mold": one lodged enclosure, one tendril
// cycling fixed paths through its subnet. Watch the sweep, thread a foothold.
//
// Deliberately only ONE ICE type. No Lance/Hydra/Stalker/migration yet.

// ---------------------------------------------------------------------
// State
// ---------------------------------------------------------------------

/** @typedef {Object} NodeDef
 * @property {string} id
 * @property {string} label
 * @property {'ingress'|'router'|'conduit'|'host'|'anchor'|'enclosure'} kind
 * @property {number} x  // 0..1
 * @property {number} y  // 0..1
 * @property {boolean} revealed
 * @property {boolean} foothold
 * @property {boolean} host   // host-grade: valid ICE home
 */

const STATE = {
  // Scene is intentionally small and legible.
  nodes: {
    'wan':        { id: 'wan',        label: 'WAN INGRESS',   kind: 'ingress',   x: 0.08, y: 0.50, revealed: true,  foothold: true,  host: false },
    'dmz-rtr':    { id: 'dmz-rtr',    label: 'BOUNDARY RTR',  kind: 'router',    x: 0.24, y: 0.50, revealed: true,  foothold: false, host: false },
    'junc-a':     { id: 'junc-a',     label: 'JUNCTION A',    kind: 'conduit',   x: 0.42, y: 0.30, revealed: true,  foothold: false, host: false },
    'junc-b':     { id: 'junc-b',     label: 'JUNCTION B',    kind: 'conduit',   x: 0.56, y: 0.50, revealed: true,  foothold: false, host: false },
    'junc-c':     { id: 'junc-c',     label: 'JUNCTION C',    kind: 'conduit',   x: 0.42, y: 0.70, revealed: true,  foothold: false, host: false },
    'bypass-d':   { id: 'bypass-d',   label: 'BYPASS D',      kind: 'conduit',   x: 0.56, y: 0.18, revealed: true,  foothold: false, host: false },
    'sec-host':   { id: 'sec-host',   label: 'COMPUTE BLADE', kind: 'host',      x: 0.74, y: 0.62, revealed: true,  foothold: false, host: true  },
    'target':     { id: 'target',     label: 'VAULT ANCHOR',  kind: 'anchor',    x: 0.90, y: 0.40, revealed: true,  foothold: false, host: false },
  },
  edges: [
    { from: 'wan',      to: 'dmz-rtr' },
    { from: 'dmz-rtr',  to: 'junc-a' },
    { from: 'dmz-rtr',  to: 'junc-c' },
    { from: 'junc-a',   to: 'junc-b' },
    { from: 'junc-a',   to: 'bypass-d' },
    { from: 'junc-c',   to: 'junc-b' },
    { from: 'bypass-d', to: 'sec-host' },
    { from: 'junc-b',   to: 'sec-host' },
    { from: 'junc-b',   to: 'target' },
    { from: 'sec-host', to: 'target' },
  ],

  // ICE: one enclosure, one Sweeper tendril.
  ice: {
    enclosureId: 'sec-host',
    enclaveRevealed: false,
    // cycle: array of paths; each path is an ordered node list (not incl. enclosure)
    paths: [
      ['junc-b', 'junc-a', 'bypass-d'],   // path A: sweeps the north loop
      ['junc-b', 'junc-c'],               // path B: sweeps the south leg
      ['junc-b', 'target'],               // path C: sweeps toward the vault
    ],
    pathIndex: 0,
    pathPos: -1,        // -1 = retracted at home; 0.. = index into current path
    dwellPerNode: 1.6,  // seconds dwelling on each node
    moveTime: 0.5,      // seconds to travel between nodes
    phase: 'dwell',     // 'dwell' | 'move'
    phaseTimer: 1.6,
    severed: false,     // true while re-casting after a sever
    recastTime: 3.0,
    recastTimer: 0,
    // occupied node ids (enclosure + current tendril node)
    get occupied() {
      const occ = ['sec-host'];
      if (!this.severed && this.pathPos >= 0) {
        occ.push(this.paths[this.pathIndex][this.pathPos]);
      }
      return occ;
    },
  },

  // Player tether
  activeTether: null,   // array of node ids from nearest foothold to target
  activeTarget: null,
  activeOp: null,       // { type:'foothold', targetId, progress }
  waitingForHold: false,
  isHolding: false,

  traceRoute: null,
  traceProgress: 0,
  alert: false,
  severCooldown: 0,
  log_lines: [],
};

// ---------------------------------------------------------------------
// DOM + log
// ---------------------------------------------------------------------
const canvas = document.getElementById('crt');
const ctx = canvas.getContext('2d');
const logStream = document.getElementById('log-stream');
const cli = document.getElementById('cli');
const alertBadge = document.getElementById('alert-badge');

function log(msg, type = 'system') {
  const el = document.createElement('div');
  el.className = `log-line ${type}`;
  el.textContent = `[${new Date().toLocaleTimeString()}] ${msg}`;
  logStream.appendChild(el);
  logStream.scrollTop = logStream.scrollHeight;
}

function resize() {
  canvas.width = canvas.parentElement.clientWidth;
  canvas.height = canvas.parentElement.clientHeight;
}
window.addEventListener('resize', resize);
resize();

// ---------------------------------------------------------------------
// Graph helpers
// ---------------------------------------------------------------------
function neighborsOf(id) {
  const out = [];
  for (const e of STATE.edges) {
    if (e.from === id) out.push(e.to);
    if (e.to === id) out.push(e.from);
  }
  return out;
}

// BFS from any foothold to targetId, traversing only revealed nodes.
function findPathTo(targetId) {
  const q = [];
  const seen = new Set();
  const parent = {};
  for (const n of Object.values(STATE.nodes)) {
    if (n.foothold) { q.push(n.id); seen.add(n.id); }
  }
  while (q.length) {
    const cur = q.shift();
    if (cur === targetId) {
      const path = [cur];
      let s = cur;
      while (parent[s]) { s = parent[s]; path.unshift(s); }
      return path;
    }
    for (const nb of neighborsOf(cur)) {
      if (seen.has(nb)) continue;
      const node = STATE.nodes[nb];
      if (node && (node.revealed || nb === targetId)) {
        seen.add(nb); parent[nb] = cur; q.push(nb);
      }
    }
  }
  return null;
}

function tetherOccupies(nodeId) {
  return !!(STATE.activeTether && STATE.activeTether.includes(nodeId));
}

// ---------------------------------------------------------------------
// Commands
// ---------------------------------------------------------------------
function handleCommand(raw) {
  const cmd = raw.trim();
  if (!cmd) return;
  log(`> ${cmd}`, 'action');
  cli.value = '';
  const [verb, arg] = cmd.split(/\s+/);

  switch (verb.toLowerCase()) {
    case 'help':
      log('Commands:');
      log('  tether <id>     - Stretch an exposed tether to a node');
      log('  foothold        - Hold [ENTER] to breach the tethered anchor');
      log('  sever           - Drop your tether (safety)');
      log('  sever-tendril   - Cut the ICE tendril at the node it occupies');
      log('  status          - Print state');
      break;

    case 'status': {
      log(`Footholds: ${Object.values(STATE.nodes).filter(n => n.foothold).map(n => n.id).join(', ') || '(none)'}`);
      if (STATE.activeTether) log(`Tether: ${STATE.activeTether.join(' => ')}`, 'warn');
      else log('Tether: retracted');
      const ice = STATE.ice;
      if (ice.severed) log(`ICE tendril: SEVERED — re-casting in ${ice.recastTimer.toFixed(1)}s`, 'ice');
      else log(`ICE sweep: path ${['A','B','C'][ice.pathIndex]} @ ${ice.pathPos < 0 ? 'home (retracted)' : ice.paths[ice.pathIndex][ice.pathPos]}`, 'ice');
      log(`ICE occupancy: [${ice.occupied.join(', ')}]`, 'ice');
      log(`Enclosure: ${ice.enclaveRevealed ? ice.enclosureId + ' (LOCATED)' : 'unknown'}`);
      break;
    }

    case 'tether': {
      const target = STATE.nodes[arg];
      if (!target) { log(`Unknown node: "${arg}"`, 'warn'); return; }
      if (!target.revealed) { log(`Node ${arg} not revealed.`, 'warn'); return; }
      if (target.foothold) { log(`Node ${arg} is already a foothold.`, 'warn'); return; }
      const path = findPathTo(arg);
      if (!path) { log(`No route from any foothold to ${arg}.`, 'warn'); return; }
      STATE.activeTether = path;
      STATE.activeTarget = arg;
      STATE.activeOp = null;
      log(`Tether deployed: ${path.join(' => ')}`, 'warn');
      revealNeighbors(arg);
      break;
    }

    case 'sever': {
      if (!STATE.activeTether) { log('No tether to sever.', 'system'); return; }
      log(`Tether retracted to safety.`, 'success');
      STATE.activeTether = null; STATE.activeTarget = null; STATE.activeOp = null;
      break;
    }

    case 'sever-tendril': {
      const ice = STATE.ice;
      if (ice.severed) { log('Tendril already severed (re-casting).', 'warn'); return; }
      if (ice.pathPos < 0) { log('Tendril is retracted at home — nothing to cut.', 'warn'); return; }
      const nodeId = ice.paths[ice.pathIndex][ice.pathPos];
      log(`CUT! Tendril severed at [${nodeId}].`, 'success');
      log(`Instance wounded — re-casting from enclosure. Cycle resets to path A.`, 'ice');
      ice.severed = true;
      ice.recastTimer = ice.recastTime;
      ice.enclaveRevealed = true;   // cutting it exposes the home
      break;
    }

    case 'foothold': {
      const targetId = arg || STATE.activeTarget;
      if (!targetId || !STATE.nodes[targetId]) { log('No tethered target.', 'warn'); return; }
      if (!STATE.activeTether || STATE.activeTarget !== targetId) { log(`Must be tethered to ${targetId}.`, 'warn'); return; }
      if (STATE.nodes[targetId].kind !== 'anchor') {
        log(`[DENIED] ${targetId} is not an anchor — open ground only.`, 'warn');
        return;
      }
      STATE.activeOp = { type: 'foothold', targetId, progress: 0 };
      STATE.waitingForHold = true;
      log(`[READY] Press & HOLD [ENTER] to breach ${targetId}.`, 'action');
      break;
    }

    default:
      log(`Unknown command: "${verb}". Try "help".`, 'warn');
  }
}

function revealNeighbors(nodeId) {
  for (const nb of neighborsOf(nodeId)) {
    if (!STATE.nodes[nb].revealed) {
      STATE.nodes[nb].revealed = true;
      log(`[RADAR] Revealed ${nb}`, 'action');
    }
  }
}

// ---------------------------------------------------------------------
// Input: hold-to-sustain (Enter), tab completion
// ---------------------------------------------------------------------
cli.addEventListener('keydown', (e) => {
  if (e.key === 'Tab') {
    e.preventDefault();
    tabComplete();
    return;
  }
  if (e.key === 'Enter') {
    if (STATE.waitingForHold) {
      if (!STATE.isHolding) {
        STATE.isHolding = true;
        log(`[HOLD] Sustaining breach... keep ENTER held.`, 'action');
      }
      return;
    }
    handleCommand(cli.value);
  }
});

cli.addEventListener('keyup', (e) => {
  if (e.key === 'Enter' && STATE.isHolding) {
    STATE.isHolding = false;
    if (STATE.activeOp) {
      log(`[RELEASED] Breach aborted — tether snaps back.`, 'warn');
      STATE.activeOp = null;
      STATE.activeTether = null;
      STATE.activeTarget = null;
    }
    STATE.waitingForHold = false;
  }
});

function tabComplete() {
  const verbs = ['tether', 'foothold', 'sever', 'sever-tendril', 'status', 'help'];
  const parts = cli.value.trimStart().split(/\s+/);
  if (parts.length <= 1) {
    const m = verbs.filter(v => v.startsWith(parts[0].toLowerCase()));
    if (m.length === 1) cli.value = m[0] + ' ';
    else if (m.length > 1) log(`Matches: ${m.join('  ')}`);
  } else if (parts.length === 2) {
    const m = Object.keys(STATE.nodes).filter(id => id.startsWith(parts[1].toLowerCase()) && STATE.nodes[id].revealed);
    if (m.length === 1) cli.value = `${parts[0]} ${m[0]} `;
    else if (m.length > 1) log(`Nodes: ${m.join('  ')}`);
  }
}

// ---------------------------------------------------------------------
// Update
// ---------------------------------------------------------------------
let lastTime = performance.now();

function update(dt) {
  updateIce(dt);

  // Foothold breach progress (only while holding)
  if (STATE.activeOp && STATE.activeTether && STATE.isHolding) {
    const op = STATE.activeOp;
    op.progress += dt * 0.25; // ~4s
    if (op.progress >= 1) {
      STATE.nodes[op.targetId].foothold = true;
      log(`>>> FOOTHOLD SECURED at [${op.targetId}].`, 'success');
      revealNeighbors(op.targetId);
      STATE.activeOp = null; STATE.activeTether = null; STATE.activeTarget = null;
      STATE.waitingForHold = false; STATE.isHolding = false;
      if (op.targetId === 'target') {
        log(`*** OBJECTIVE COMPLETE — foothold established past the sweep. ***`, 'success');
      }
    }
  }

  // Node contention: does the tether co-occupy a node the ICE occupies?
  if (STATE.activeTether && !STATE.traceRoute && !STATE.ice.severed) {
    for (const occ of STATE.ice.occupied) {
      if (tetherOccupies(occ)) {
        tripTrace(occ);
        break;
      }
    }
  }

  // Trace burn
  if (STATE.traceRoute) {
    STATE.traceProgress += dt * 0.4;
    if (STATE.traceProgress >= 1) {
      STATE.traceProgress = 0;
      const burned = STATE.traceRoute.shift();
      if (burned && STATE.nodes[burned].foothold) {
        STATE.nodes[burned].foothold = false;
        log(`TRACE burned foothold [${burned}]!`, 'danger');
        if (burned === 'wan') log(`FATAL: traced to WAN. Run over.`, 'danger');
      }
      if (STATE.traceRoute.length === 0) {
        STATE.traceRoute = null; STATE.alert = false;
        alertBadge.textContent = 'STEALTH'; alertBadge.className = 'status-badge';
      }
    }
  }
}

function tripTrace(nodeId) {
  log(`CRITICAL: tether co-occupies [${nodeId}] with ICE tendril!`, 'danger');
  log(`TRACE-BACK INITIATED along tether.`, 'danger');
  STATE.traceRoute = [...STATE.activeTether].reverse();
  STATE.traceProgress = 0;
  STATE.alert = true;
  alertBadge.textContent = 'TRACE ACTIVE';
  alertBadge.className = 'status-badge alert';
}

function updateIce(dt) {
  const ice = STATE.ice;

  if (ice.severed) {
    ice.recastTimer -= dt;
    if (ice.recastTimer <= 0) {
      ice.severed = false;
      ice.pathIndex = 0;   // reset to path A
      ice.pathPos = -1;
      ice.phase = 'dwell';
      ice.phaseTimer = ice.dwellPerNode;
      log(`[ICE] Tendril re-cast from enclosure. Sweep reset to path A.`, 'ice');
    }
    return;
  }

  ice.phaseTimer -= dt;

  if (ice.phase === 'dwell') {
    if (ice.phaseTimer <= 0) {
      const path = ice.paths[ice.pathIndex];
      if (ice.pathPos < path.length - 1) {
        // advance along current path
        ice.pathPos += 1;
        ice.phase = 'move';
        ice.phaseTimer = ice.moveTime;
        // reveal the enclave once the tendril is seen reaching a node
        if (!ice.enclaveRevealed) {
          ice.enclaveRevealed = true;
          log(`[ICE] Tendril trace located the enclosure: [${ice.enclosureId}].`, 'ice');
        }
      } else {
        // retract, move to next path
        ice.pathPos = -1;
        ice.pathIndex = (ice.pathIndex + 1) % ice.paths.length;
        ice.phase = 'dwell';
        ice.phaseTimer = ice.dwellPerNode;
      }
    }
  } else if (ice.phase === 'move') {
    if (ice.phaseTimer <= 0) {
      ice.phase = 'dwell';
      ice.phaseTimer = ice.dwellPerNode;
    }
  }
}

// ---------------------------------------------------------------------
// Render
// ---------------------------------------------------------------------
function render() {
  const w = canvas.width, h = canvas.height, t = performance.now() * 0.001;
  ctx.clearRect(0, 0, w, h);

  // grid
  ctx.strokeStyle = 'rgba(32,40,60,0.25)';
  ctx.lineWidth = 1;
  for (let x = 0; x < w; x += 40) { ctx.beginPath(); ctx.moveTo(x,0); ctx.lineTo(x,h); ctx.stroke(); }
  for (let y = 0; y < h; y += 40) { ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(w,y); ctx.stroke(); }

  const ice = STATE.ice;
  const occSet = new Set(ice.occupied);

  // edges
  for (const e of STATE.edges) {
    const a = STATE.nodes[e.from], b = STATE.nodes[e.to];
    if (!a.revealed && !b.revealed) continue;
    const ax = a.x*w, ay = a.y*h, bx = b.x*w, by = b.y*h;

    const isTether = isInPath(e.from, e.to, STATE.activeTether);
    const isBurning = isInPath(e.from, e.to, STATE.traceRoute);
    const isTendril = !ice.severed && isTendrilEdge(e.from, e.to);

    if (isBurning) { ctx.strokeStyle = '#ff2255'; ctx.lineWidth = 4; ctx.shadowColor = '#ff2255'; ctx.shadowBlur = 15; }
    else if (isTether) { ctx.strokeStyle = '#ffb700'; ctx.lineWidth = 3; ctx.shadowColor = '#ffb700'; ctx.shadowBlur = 12; }
    else if (isTendril) { ctx.strokeStyle = 'rgba(160,107,255,0.85)'; ctx.lineWidth = 2.5; ctx.shadowColor = '#a06bff'; ctx.shadowBlur = 10; }
    else { ctx.strokeStyle = 'rgba(70,90,130,0.35)'; ctx.lineWidth = 1.5; ctx.shadowBlur = 0; }

    ctx.beginPath(); ctx.moveTo(ax,ay); ctx.lineTo(bx,by); ctx.stroke();
    ctx.shadowBlur = 0;
  }

  // nodes
  for (const n of Object.values(STATE.nodes)) {
    if (!n.revealed) continue;
    const nx = n.x*w, ny = n.y*h;
    ctx.save(); ctx.translate(nx, ny);

    if (n.foothold) {
      ctx.strokeStyle = '#00ff66'; ctx.shadowColor = '#00ff66'; ctx.shadowBlur = 10; ctx.lineWidth = 2;
      poly(0,0,16,6); poly(0,0,10,6);
      ctx.rotate(t*1.5); ctx.strokeRect(-2,-2,4,4);
    } else if (n.kind === 'enclosure') {
      // enclosure glyph (violet angular home)
      ctx.strokeStyle = '#a06bff'; ctx.shadowColor = '#a06bff'; ctx.shadowBlur = 12; ctx.lineWidth = 2;
      poly(0,0,17,6); poly(0,0,9,3);
    } else if (n.host) {
      // host-grade: heavy square (valid ICE home) — violet-tinted ring
      ctx.strokeStyle = ice.enclaveRevealed && ice.enclosureId === n.id ? '#a06bff' : '#00e5ff';
      ctx.shadowColor = ctx.strokeStyle; ctx.shadowBlur = 8; ctx.lineWidth = 2;
      poly(0,0,15,4);
      ctx.lineWidth = 1; ctx.strokeRect(-19,-19,38,38); // 'host' halo
    } else if (n.kind === 'anchor') {
      ctx.strokeStyle = '#ffb700'; ctx.shadowColor = '#ffb700'; ctx.shadowBlur = 12; ctx.lineWidth = 2;
      poly(0,0,16,8);
    } else if (n.kind === 'router') {
      ctx.strokeStyle = '#00e5ff'; ctx.shadowColor = '#00e5ff'; ctx.shadowBlur = 6; ctx.lineWidth = 2;
      poly(0,0,14,4);
    } else {
      ctx.strokeStyle = 'rgba(0,229,255,0.6)'; ctx.shadowColor = '#00e5ff'; ctx.shadowBlur = 3; ctx.lineWidth = 1.5;
      poly(0,0,10,4);
    }

    // breach progress ring
    if (STATE.activeOp && STATE.activeOp.targetId === n.id) {
      const p = STATE.activeOp.progress;
      ctx.strokeStyle = '#00ff66'; ctx.shadowColor = '#00ff66'; ctx.shadowBlur = 15; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(0,0,25, -Math.PI/2, -Math.PI/2 + p*2*Math.PI); ctx.stroke();
    }

    // ICE occupancy on this node
    if (occSet.has(n.id)) {
      ctx.strokeStyle = '#a06bff'; ctx.shadowColor = '#a06bff'; ctx.shadowBlur = 14; ctx.lineWidth = 2.5;
      ctx.rotate(t*2.5);
      poly(0,0,22,6);
    }

    ctx.restore();

    ctx.font = '11px monospace'; ctx.shadowBlur = 0;
    ctx.fillStyle = n.foothold ? '#00ff66'
      : (ice.occupied.includes(n.id) ? '#a06bff'
      : (n.kind === 'anchor' ? '#ffb700' : '#c8d1e0'));
    const tag = n.host ? ' [host]' : '';
    ctx.fillText(`${n.id}${tag}`, nx + 22, ny + 4);
  }

  // ICE enclosure callout when located
  if (ice.enclaveRevealed && !ice.severed) {
    const en = STATE.nodes[ice.enclosureId];
    ctx.font = '10px monospace';
    ctx.fillStyle = '#a06bff';
    ctx.fillText('◆ ICE ENCLOSURE', en.x*w - 20, en.y*h - 26);
  }
}

function isInPath(a, b, path) {
  if (!path || path.length < 2) return false;
  for (let i = 0; i < path.length - 1; i++) {
    const p1 = path[i], p2 = path[i+1];
    if ((p1===a&&p2===b) || (p1===b&&p2===a)) return true;
  }
  return false;
}

// The tendril's current edge: enclosure -> path[0] when retracted-start,
// otherwise between consecutive visited nodes of the active path.
function isTendrilEdge(a, b) {
  const ice = STATE.ice;
  if (ice.severed) return false;
  const path = ice.paths[ice.pathIndex];
  // retracted at home: no tendril line out
  if (ice.pathPos < 0) return false;
  // build the visited prefix incl. enclosure
  const visited = [ice.enclosureId, ...path.slice(0, ice.pathPos + 1)];
  for (let i = 0; i < visited.length - 1; i++) {
    const p1 = visited[i], p2 = visited[i+1];
    if ((p1===a&&p2===b) || (p1===b&&p2===a)) return true;
  }
  return false;
}

function poly(x, y, r, sides) {
  ctx.beginPath();
  for (let i = 0; i < sides; i++) {
    const ang = (i * 2 * Math.PI) / sides;
    const px = x + r*Math.cos(ang), py = y + r*Math.sin(ang);
    i === 0 ? ctx.moveTo(px,py) : ctx.lineTo(px,py);
  }
  ctx.closePath(); ctx.stroke();
}

function loop(now) {
  const dt = (now - lastTime) * 0.001;
  lastTime = now;
  update(dt);
  render();
  requestAnimationFrame(loop);
}

// ---------------------------------------------------------------------
// Boot + agent bridge
// ---------------------------------------------------------------------
log('STARNET // ENCLOSURE CONTENTION (fixture 04)', 'system');
log('You hold WAN INGRESS. One ICE enclosure sweeps this subnet.', 'ice');
log('Goal: breach the VAULT ANCHOR past the sweep. Watch the tendril cycle.', 'system');
log('Try: "status" then "tether junc-a".', 'system');
requestAnimationFrame(loop);

window.starnet = {
  command(cmd) { handleCommand(cmd); return this.getState(); },
  startHold() { if (STATE.waitingForHold) { STATE.isHolding = true; log(`[AGENT HOLD] sustaining...`, 'action'); } return this.getState(); },
  releaseHold() {
    if (STATE.isHolding) {
      STATE.isHolding = false;
      if (STATE.activeOp) { STATE.activeOp = null; STATE.activeTether = null; STATE.activeTarget = null; }
      STATE.waitingForHold = false;
    }
    return this.getState();
  },
  getState() {
    const ice = STATE.ice;
    return {
      wallet: STATE.wallet,
      activeTether: STATE.activeTether,
      activeTarget: STATE.activeTarget,
      activeOp: STATE.activeOp,
      alert: STATE.alert,
      traceRoute: STATE.traceRoute,
      ice: {
        enclosureId: ice.enclosureId,
        enclaveRevealed: ice.enclaveRevealed,
        pathIndex: ice.pathIndex,
        pathLabel: ['A','B','C'][ice.pathIndex],
        pathPos: ice.pathPos,
        phase: ice.phase,
        severed: ice.severed,
        occupied: ice.occupied,
      },
      nodes: Object.fromEntries(Object.entries(STATE.nodes).map(([id, n]) => [id, {
        id: n.id, kind: n.kind, host: n.host, foothold: n.foothold, revealed: n.revealed,
      }])),
    };
  },
  getLogs(tail = 15) {
    return Array.from(document.querySelectorAll('.log-line')).slice(-tail).map(el => el.textContent);
  },
};
