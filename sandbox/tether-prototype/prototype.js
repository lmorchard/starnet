// Starnet // Tether & Foothold Vector Prototype
// Explores:
// 1. Organic, non-grid network layout (clusters + backbone traces)
// 2. Footholds (stealth outposts, clears fog of war)
// 3. Exposed Tethers (hot wires that can be cut/intercepted by ICE)
// 4. ICE line-patrol & backward trace burning
// 5. Pure 2D canvas vector graphics with phosphene bloom

/**
 * @typedef {Object} Node
 * @property {string} id
 * @property {string} label
 * @property {string} subnet
 * @property {'anchor'|'conduit'|'target'} kind - anchor=can be foothold; conduit=open ground only; target=terminal objective
 * @property {number} x - 0..1 normalized coords
 * @property {number} y - 0..1 normalized coords
 * @property {'locked'|'open'|'foothold'} status
 * @property {boolean} revealed
 * @property {number} [credits]
 * @property {number} [hackProgress]
 */

/**
 * @typedef {Object} Ice
 * @property {string} id
 * @property {string} currentNodeId
 * @property {string|null} targetNodeId
 * @property {number} dwellTime - remaining dwell in seconds
 * @property {number} transitProgress - 0..1 if in transit along wire
 * @property {number} transitSpeed
 */

const STATE = {
  wallet: 0,
  nodes: {
    'gw': { id: 'gw', label: 'WAN GATEWAY', subnet: 'dmz', kind: 'anchor', x: 0.12, y: 0.5, status: 'foothold', revealed: true },
    'dmz-switch': { id: 'dmz-switch', label: 'PACKET SWITCH', subnet: 'dmz', kind: 'conduit', x: 0.25, y: 0.35, status: 'locked', revealed: true },
    'dmz-mail': { id: 'dmz-mail', label: 'MAIL RELAY', subnet: 'dmz', kind: 'conduit', x: 0.24, y: 0.65, status: 'locked', revealed: true },
    'rtr-core': { id: 'rtr-core', label: 'BACKBONE RTR', subnet: 'corp', kind: 'anchor', x: 0.42, y: 0.5, status: 'locked', revealed: false },
    'corp-cable': { id: 'corp-cable', label: 'OPTICAL TRUNK', subnet: 'corp', kind: 'conduit', x: 0.58, y: 0.32, status: 'locked', revealed: false },
    'corp-ops': { id: 'corp-ops', label: 'FACILITY JUNCTION', subnet: 'corp', kind: 'conduit', x: 0.56, y: 0.68, status: 'locked', revealed: false },
    'sec-mon': { id: 'sec-mon', label: 'SEC MONITOR', subnet: 'sec', kind: 'anchor', x: 0.72, y: 0.5, status: 'locked', revealed: false },
    'vault': { id: 'vault', label: 'CRYPTO-VAULT', subnet: 'vault', kind: 'target', x: 0.88, y: 0.35, status: 'locked', revealed: false, credits: 5000 },
  },
  edges: [
    { from: 'gw', to: 'dmz-switch' },
    { from: 'gw', to: 'dmz-mail' },
    { from: 'dmz-switch', to: 'rtr-core' },
    { from: 'dmz-mail', to: 'rtr-core' },
    { from: 'rtr-core', to: 'corp-cable' },
    { from: 'rtr-core', to: 'corp-ops' },
    { from: 'corp-cable', to: 'sec-mon' },
    { from: 'corp-ops', to: 'sec-mon' },
    { from: 'sec-mon', to: 'vault' },
  ],
  // Active exposed tether path (list of node IDs from closest foothold to target)
  activeTether: null,
  activeTarget: null,
  // Timed hack / siphon operation
  activeOp: null, // { type: 'foothold'|'drain', targetId: string, progress: 0..1 }
  // Burning trace (list of node IDs burning back toward WAN)
  traceRoute: null,
  traceProgress: 0,
  alert: false,
  deckIntegrity: 100,
  ice: [
    { id: 'ICE-01', currentNodeId: 'dmz-switch', targetNodeId: null, dwellTime: 4.0, transitProgress: 0, transitSpeed: 0.45 },
    { id: 'ICE-02', currentNodeId: 'rtr-core', targetNodeId: null, dwellTime: 6.0, transitProgress: 0, transitSpeed: 0.35 },
  ]
};

// Canvas setup
const canvas = /** @type {HTMLCanvasElement} */ (document.getElementById('crt'));
const ctx = canvas.getContext('2d');
const logStream = document.getElementById('log-stream');
const cli = /** @type {HTMLInputElement} */ (document.getElementById('cli'));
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

// Command handler
function handleCommand(raw) {
  const cmd = raw.trim();
  if (!cmd) return;
  log(`> ${cmd}`, 'action');
  cli.value = '';

  const [verb, arg] = cmd.split(/\s+/);

  switch (verb.toLowerCase()) {
    case 'help':
      log('Commands:');
      log('  tether <id>   - Stretch an exposed live tether across conduits to target');
      log('  sever         - Drop the active exposed tether (immediate safety)');
      log('  foothold <id> - Begin heavy breach & rootkit install on an Anchor node (takes time!)');
      log('  drain <id>    - Siphon credits from a Crypto-Vault via active tether');
      log('  scuttle <id>  - Sacrifice/sever a foothold to stop an incoming trace');
      log('  probe <id>    - Inspect a revealed node for vulnerabilities');
      log('  status        - Print current network telemetry and wallet');
      break;

    case 'status':
      log(`WALLET: ¢${STATE.wallet} | Footholds: ${Object.values(STATE.nodes).filter(n => n.status === 'foothold').map(n => n.id).join(', ')}`);
      if (STATE.activeOp) {
        log(`OP IN PROGRESS: ${STATE.activeOp.type.toUpperCase()} on [${STATE.activeOp.targetId}] (${Math.round(STATE.activeOp.progress * 100)}%)`, 'warn');
      }
      if (STATE.activeTether) {
        log(`Active Exposed Tether: ${STATE.activeTether.join(' ===> ')}`, 'warn');
      } else {
        log('No exposed tethers. State: DORMANT / STEALTH.');
      }
      break;

    case 'tether':
      if (!arg || !STATE.nodes[arg]) {
        log(`Unknown node target: "${arg}"`, 'warn');
        return;
      }
      const target = STATE.nodes[arg];
      if (!target.revealed) {
        log(`Node ${arg} is hidden in fog of war. Target unmapped.`, 'warn');
        return;
      }
      if (target.status === 'foothold') {
        log(`Node ${arg} is already an established foothold.`, 'warn');
        return;
      }
      // Find shortest path from any foothold to target
      const path = findPathFromFoothold(arg);
      if (!path) {
        log(`No accessible route from any current foothold to ${arg}!`, 'warn');
        return;
      }
      STATE.activeTether = path;
      STATE.activeTarget = arg;
      STATE.activeOp = null; // Reset any previous op
      log(`Tether deployed! Route exposed: ${path.join(' -> ')}`, 'warn');
      log(`WARNING: Tether wire is unencrypted conductor. ICE contact will trip trace.`, 'warn');

      // TETHERING TO A NODE GIVES IMMEDIATE LINE-OF-SIGHT RADAR!
      revealNeighbors(arg);
      break;

    case 'sever':
      if (!STATE.activeTether) {
        log('No active tether to sever.', 'system');
        return;
      }
      log(`Severing tether to ${STATE.activeTarget}. Line retracted.`, 'success');
      STATE.activeTether = null;
      STATE.activeTarget = null;
      STATE.activeOp = null;
      break;

    case 'foothold':
      const targetId = arg || STATE.activeTarget;
      if (!targetId || !STATE.nodes[targetId]) {
        log(`Unknown node: "${targetId}"`, 'warn');
        return;
      }
      const fn = STATE.nodes[targetId];
      if (!STATE.activeTether || STATE.activeTarget !== targetId) {
        log(`You must maintain an active tether to ${targetId} to establish a foothold!`, 'warn');
        return;
      }
      if (fn.kind !== 'anchor') {
        log(`[DENIED] ${targetId} is a ${fn.label} (${fn.kind}). It is open ground / conduit only — cannot host a resident foothold!`, 'warn');
        log(`Look for Router / Monitor anchor nodes to secure permanent footholds.`, 'system');
        return;
      }
      if (fn.status === 'foothold') {
        log(`Node ${targetId} is already a foothold.`, 'warn');
        return;
      }
      // Start heavy juicy hack time sink!
      STATE.activeOp = { type: 'foothold', targetId: targetId, progress: 0 };
      STATE.waitingForHold = true;
      log(`[INTRUSION READY] Foothold payload staged for ${targetId}.`, 'warn');
      log(`>>> PRESS & HOLD [ENTER] to sustain breach until 100%! (Release to snap back)`, 'action');
      break;

    case 'drain':
      const drainTargetId = arg || STATE.activeTarget;
      if (!drainTargetId || !STATE.nodes[drainTargetId]) {
        log(`Unknown target: "${drainTargetId}"`, 'warn');
        return;
      }
      const vn = STATE.nodes[drainTargetId];
      if (!STATE.activeTether || STATE.activeTarget !== drainTargetId) {
        log(`You must maintain an active tether to ${drainTargetId} to initiate a credit drain!`, 'warn');
        return;
      }
      if (vn.kind !== 'target' || !vn.credits) {
        log(`Node ${arg} does not hold a drainable crypto-vault!`, 'warn');
        return;
      }
      if (vn.credits <= 0) {
        log(`Vault ${arg} has already been emptied!`, 'warn');
        return;
      }
      STATE.activeOp = { type: 'drain', targetId: arg, progress: 0 };
      STATE.waitingForHold = true;
      log(`[SIPHON READY] Channel aligned to ${arg}.`, 'warn');
      log(`>>> PRESS & HOLD [ENTER] to siphon credits! (Release to snap back)`, 'action');
      break;

    case 'scuttle':
      if (!arg || !STATE.nodes[arg]) {
        log(`Target unknown: "${arg}"`, 'warn');
        return;
      }
      if (arg === 'gw') {
        log(`CRITICAL: Cannot scuttle primary WAN Gateway!`, 'danger');
        return;
      }
      if (STATE.nodes[arg].status !== 'foothold') {
        log(`Node ${arg} is not a foothold.`, 'warn');
        return;
      }
      STATE.nodes[arg].status = 'locked';
      log(`[SCUTTLE] Self-destructing kernel on ${arg}! Node isolated.`, 'warn');
      if (STATE.traceRoute && STATE.traceRoute.includes(arg)) {
        log(`TRACE INTERCEPTED! Scuttle broke the trace conduit. Trace defeated!`, 'success');
        STATE.traceRoute = null;
        STATE.alert = false;
        alertBadge.textContent = 'STEALTH';
        alertBadge.className = 'status-badge';
      }
      break;

    case 'probe':
      if (!arg || !STATE.nodes[arg]) {
        log(`Unknown node: "${arg}"`, 'warn');
        return;
      }
      const n = STATE.nodes[arg];
      if (!n.revealed) {
        log(`Cannot probe unrevealed node.`, 'warn');
        return;
      }
      log(`PROBE RESULT [${n.id} - ${n.label}]:`);
      log(`  Subnet: ${n.subnet} | Status: ${n.status}`);
      log(`  Exploit vector: [CVE-BUFFER-OVERFLOW] - vulnerable`);
      break;

    default:
      log(`Unrecognized command: "${verb}". Type "help" for instructions.`, 'warn');
  }
}

cli.addEventListener('keydown', (e) => {
  // TAB Completion
  if (e.key === 'Tab') {
    e.preventDefault();
    doTabComplete();
    return;
  }

  // ESC / Ctrl-C as reactive Alt-Fire / Countermeasure while sustaining an op
  if ((e.key === 'Escape' || (e.ctrlKey && e.key === 'c')) && STATE.activeOp && STATE.isHolding) {
    e.preventDefault();
    triggerAltFire();
    return;
  }

  if (e.key === 'Enter') {
    // If waiting for sustained hold on active op:
    if (STATE.waitingForHold) {
      if (!STATE.isHolding) {
        STATE.isHolding = true;
        log(`[SUSTAIN ENGAGED] Primary hold locked... Keep ENTER held!`, 'action');
        log(`[ALT-FIRE ARMED] Press [ESC] or [Ctrl-C] to fire CHAFF COUNTERMEASURE!`, 'system');
      }
      return;
    }
    handleCommand(cli.value);
  }
});

cli.addEventListener('keyup', (e) => {
  if (e.key === 'Enter') {
    if (STATE.isHolding) {
      STATE.isHolding = false;
      if (STATE.activeOp) {
        log(`[HOLD RELEASED] ENTER released! Tether snapped back to safety.`, 'warn');
        STATE.activeOp = null;
        STATE.activeTether = null;
        STATE.activeTarget = null;
      }
      STATE.waitingForHold = false;
    }
  }
});

// Tab autocompletion for commands and revealed node IDs
function doTabComplete() {
  const val = cli.value;
  const parts = val.trimStart().split(/\s+/);
  const verbs = ['tether', 'foothold', 'drain', 'sever', 'scuttle', 'probe', 'status', 'help'];
  const revealedNodes = Object.keys(STATE.nodes).filter(id => STATE.nodes[id].revealed);

  if (parts.length <= 1) {
    // Complete command verb
    const partial = parts[0].toLowerCase();
    const matches = verbs.filter(v => v.startsWith(partial));
    if (matches.length === 1) {
      cli.value = matches[0] + ' ';
    } else if (matches.length > 1) {
      log(`Matches: ${matches.join('  ')}`, 'system');
    }
  } else if (parts.length === 2) {
    // Complete node argument
    const verb = parts[0];
    const partial = parts[1].toLowerCase();
    const matches = revealedNodes.filter(id => id.toLowerCase().startsWith(partial));
    if (matches.length === 1) {
      cli.value = `${verb} ${matches[0]} `;
    } else if (matches.length > 1) {
      log(`Node matches: ${matches.join('  ')}`, 'system');
    }
  }
}

// ---------------------------------------------------------------------
// Mouse GUI Interaction
// Click to Tether / Click & Hold to Breach or Drain / Right-Click to Sever
// ---------------------------------------------------------------------
canvas.addEventListener('mousedown', (e) => {
  const rect = canvas.getBoundingClientRect();
  const mx = e.clientX - rect.left;
  const my = e.clientY - rect.top;
  const clickedNode = findNodeAt(mx, my);

  if (e.button === 2) {
    // Right click: Sever tether immediately
    e.preventDefault();
    if (STATE.activeTether) {
      handleCommand('sever');
    }
    return;
  }

  if (e.button === 0 && clickedNode) {
    // Left click:
    if (!clickedNode.revealed) return;

    if (clickedNode.status === 'foothold') {
      log(`Selected foothold [${clickedNode.id}].`, 'system');
      return;
    }

    if (STATE.activeTarget !== clickedNode.id) {
      // First click: Deploy tether to this node!
      handleCommand(`tether ${clickedNode.id}`);
    } else {
      // Already tethered to this node! Holding left click triggers sustained op:
      if (clickedNode.kind === 'anchor') {
        handleCommand(`foothold ${clickedNode.id}`);
        STATE.isHolding = true;
      } else if (clickedNode.kind === 'target') {
        handleCommand(`drain ${clickedNode.id}`);
        STATE.isHolding = true;
      }
    }
  }
});

window.addEventListener('mouseup', (e) => {
  if (e.button === 0 && STATE.isHolding) {
    STATE.isHolding = false;
    if (STATE.activeOp) {
      log(`[MOUSE RELEASED] Grip released! Tether snapped back to safety.`, 'warn');
      STATE.activeOp = null;
      STATE.activeTether = null;
      STATE.activeTarget = null;
    }
    STATE.waitingForHold = false;
  }
});

canvas.addEventListener('contextmenu', (e) => e.preventDefault());

function findNodeAt(px, py) {
  const w = canvas.width;
  const h = canvas.height;
  for (const n of Object.values(STATE.nodes)) {
    if (!n.revealed) continue;
    const nx = n.x * w;
    const ny = n.y * h;
    const dist = Math.hypot(px - nx, py - ny);
    if (dist <= 22) return n;
  }
  return null;
}

// Reactive Alt-Fire while holding
function triggerAltFire() {
  if (!STATE.activeTether) return;
  log(`>>> [ALT-FIRE EXECUTED] Chaff burst detonated along tether!`, 'danger');
  log(`ICE daemons blinded for 4 seconds! Scrambled away from tether nodes!`, 'success');
  // Disrupt ICE: if ICE is dwelling on or migrating to a node on the tether, scramble it!
  for (const ice of STATE.ice) {
    if (STATE.activeTether.includes(ice.currentNodeId) || STATE.activeTether.includes(ice.targetNodeId)) {
      ice.targetNodeId = null;
      ice.transitProgress = 0;
      ice.dwellTime = 4.0; // Scrambled / rebooting for 4s
      log(`[CHAFF] ${ice.id} blinded and frozen at [${ice.currentNodeId}]!`, 'warn');
    }
  }
}

// Graph helper: find route from nearest foothold to target
// IMPORTANT: Path can only traverse through revealed nodes!
// If multiple paths exist, prefer the path passing through the currently targeted/tethered node!
function findPathFromFoothold(targetId) {
  const queue = [];
  const visited = new Set();
  const parent = {};

  // All current footholds can act as tether roots
  for (const n of Object.values(STATE.nodes)) {
    if (n.status === 'foothold') {
      queue.push(n.id);
      visited.add(n.id);
    }
  }

  // If we already have an active tether or active target, see if there is an edge from activeTarget to targetId
  if (STATE.activeTarget && STATE.activeTether) {
    for (const e of STATE.edges) {
      if ((e.from === STATE.activeTarget && e.to === targetId) || (e.to === STATE.activeTarget && e.from === targetId)) {
        // Direct extension from current tether!
        return [...STATE.activeTether, targetId];
      }
    }
  }

  while (queue.length > 0) {
    const curr = queue.shift();
    if (curr === targetId) {
      // Reconstruct path
      const path = [curr];
      let step = curr;
      while (parent[step]) {
        step = parent[step];
        path.unshift(step);
      }
      return path;
    }

    // Neighbors: can only traverse if neighbor is revealed or is the target itself
    for (const e of STATE.edges) {
      const neighbor = (e.from === curr) ? e.to : (e.to === curr ? e.from : null);
      if (neighbor && !visited.has(neighbor)) {
        const neighborNode = STATE.nodes[neighbor];
        if (neighborNode && (neighborNode.revealed || neighbor === targetId)) {
          visited.add(neighbor);
          parent[neighbor] = curr;
          queue.push(neighbor);
        }
      }
    }
  }
  return null;
}

// Reveal neighbors when a node is tethered or secured
function revealNeighbors(nodeId) {
  for (const e of STATE.edges) {
    if (e.from === nodeId && !STATE.nodes[e.to].revealed) {
      STATE.nodes[e.to].revealed = true;
      log(`[RADAR] Line of sight revealed node: ${STATE.nodes[e.to].id} (${STATE.nodes[e.to].label})`, 'action');
    }
    if (e.to === nodeId && !STATE.nodes[e.from].revealed) {
      STATE.nodes[e.from].revealed = true;
      log(`[RADAR] Line of sight revealed node: ${STATE.nodes[e.from].id} (${STATE.nodes[e.from].label})`, 'action');
    }
  }
}

// ---------------------------------------------------------------------
// Game Loop & Vector CRT Renderer
// ---------------------------------------------------------------------
let lastTime = performance.now();

function update(dt) {
  // Update ICE: Migration between nodes with node-dwelling!
  for (const ice of STATE.ice) {
    if (ice.targetNodeId) {
      // In transit along wire between currentNodeId and targetNodeId
      ice.transitProgress += dt * ice.transitSpeed;
      if (ice.transitProgress >= 1) {
        // Arrived at target node!
        ice.currentNodeId = ice.targetNodeId;
        ice.targetNodeId = null;
        ice.transitProgress = 0;
        ice.dwellTime = 3.5 + Math.random() * 3.5; // Dwell on node for 3.5 - 7 seconds!

        // CHECK IF ICE JUST LANDED ON A NODE IN THE ACTIVE TETHER!
        if (STATE.activeTether && !STATE.traceRoute) {
          if (STATE.activeTether.includes(ice.currentNodeId)) {
            log(`CRITICAL: ${ice.id} migrated onto node [${ice.currentNodeId}] and detected active tether!`, 'danger');
            log(`TRACE-BACK INITIATED! Burning back toward your foothold!`, 'danger');
            STATE.traceRoute = [...STATE.activeTether].reverse();
            STATE.traceProgress = 0;
            STATE.alert = true;
            alertBadge.textContent = 'TRACE ACTIVE';
            alertBadge.className = 'status-badge alert';
          }
        }
      }
    } else {
      // Dwelling on currentNodeId
      ice.dwellTime -= dt;

      // While dwelling on this node, check if player stretches a tether through it!
      if (STATE.activeTether && !STATE.traceRoute) {
        if (STATE.activeTether.includes(ice.currentNodeId)) {
          log(`CRITICAL: Tether touched node [${ice.currentNodeId}] currently occupied by ${ice.id}!`, 'danger');
          log(`TRACE-BACK INITIATED! Burning back toward your foothold!`, 'danger');
          STATE.traceRoute = [...STATE.activeTether].reverse();
          STATE.traceProgress = 0;
          STATE.alert = true;
          alertBadge.textContent = 'TRACE ACTIVE';
          alertBadge.className = 'status-badge alert';
        }
      }

      if (ice.dwellTime <= 0) {
        // Pick an adjacent connected node to migrate to!
        const adj = [];
        for (const e of STATE.edges) {
          if (e.from === ice.currentNodeId) adj.push(e.to);
          if (e.to === ice.currentNodeId) adj.push(e.from);
        }
        if (adj.length > 0) {
          ice.targetNodeId = adj[Math.floor(Math.random() * adj.length)];
          ice.transitProgress = 0;
        }
      }
    }
  }

  // Handle active timed operation (foothold breach or credit drain)
  // ONLY advances if player is actively holding down ENTER / mouse!
  if (STATE.activeOp && STATE.activeTether && STATE.isHolding) {
    const op = STATE.activeOp;
    if (op.type === 'foothold') {
      op.progress += dt * 0.22; // ~4.5s heavy breach time sink
      if (op.progress >= 1) {
        STATE.nodes[op.targetId].status = 'foothold';
        log(`>>> FOOTHOLD SECURED at [${op.targetId}]! Rootkit resident.`, 'success');
        log(`Tether retracted into new outpost. Safe communications active.`, 'success');
        revealNeighbors(op.targetId);
        STATE.activeTether = null;
        STATE.activeTarget = null;
        STATE.activeOp = null;
        STATE.waitingForHold = false;
        STATE.isHolding = false;
      }
    } else if (op.type === 'drain') {
      op.progress += dt * 0.30; // ~3.3s drain time
      if (op.progress >= 1) {
        const v = STATE.nodes[op.targetId];
        const loot = v.credits || 0;
        v.credits = 0;
        STATE.wallet += loot;
        log(`>>> VAULT SIPHON COMPLETE! Exfiltrated ¢${loot} to off-grid wallet!`, 'success');
        log(`Tether automatically snapped back to nearest foothold.`, 'success');
        STATE.activeTether = null;
        STATE.activeTarget = null;
        STATE.activeOp = null;
        STATE.waitingForHold = false;
        STATE.isHolding = false;
      }
    }
  }

  // Handle active burning trace
  if (STATE.traceRoute) {
    STATE.traceProgress += dt * 0.4; // Burns 1 hop every ~2.5s
    if (STATE.traceProgress >= 1) {
      STATE.traceProgress = 0;
      const burnedNodeId = STATE.traceRoute.shift();
      if (burnedNodeId && STATE.nodes[burnedNodeId].status === 'foothold') {
        log(`TRACE COMPROMISED FOOTHOLD [${burnedNodeId}]! Foothold burned!`, 'danger');
        STATE.nodes[burnedNodeId].status = 'locked';
        if (burnedNodeId === 'gw') {
          log(`FATAL: Trace burned to primary gateway. DECK LOCATED. GAME OVER.`, 'danger');
          STATE.traceRoute = null;
        }
      }
    }
  }
}

function checkIceOnTether(ice, tether) {
  for (let i = 0; i < tether.length - 1; i++) {
    const a = tether[i];
    const b = tether[i+1];
    if ((ice.edgeFrom === a && ice.edgeTo === b) || (ice.edgeFrom === b && ice.edgeTo === a)) {
      // ICE is patrolling this exact edge
      return true;
    }
  }
  return false;
}

function render() {
  const w = canvas.width;
  const h = canvas.height;
  const t = performance.now() * 0.001;

  ctx.clearRect(0, 0, w, h);

  // Background subtle coordinate grid
  ctx.strokeStyle = 'rgba(32, 40, 60, 0.25)';
  ctx.lineWidth = 1;
  const gridSize = 40;
  for (let x = 0; x < w; x += gridSize) {
    ctx.beginPath();
    ctx.moveTo(x, 0); ctx.lineTo(x, h);
    ctx.stroke();
  }
  for (let y = 0; y < h; y += gridSize) {
    ctx.beginPath();
    ctx.moveTo(0, y); ctx.lineTo(w, y);
    ctx.stroke();
  }

  // Draw Edges (Network Conduits)
  for (const e of STATE.edges) {
    const from = STATE.nodes[e.from];
    const to = STATE.nodes[e.to];
    if (!from.revealed && !to.revealed) continue; // Completely hidden in fog

    const fx = from.x * w;
    const fy = from.y * h;
    const tx = to.x * w;
    const ty = to.y * h;

    // Is this edge part of the active exposed tether?
    const isTetherEdge = isEdgeInPath(e.from, e.to, STATE.activeTether);
    // Is this edge currently burning by trace?
    const isBurningEdge = isEdgeInPath(e.from, e.to, STATE.traceRoute);

    if (isBurningEdge) {
      // Searing red electrical burn
      ctx.strokeStyle = '#ff2255';
      ctx.lineWidth = 4;
      ctx.shadowColor = '#ff2255';
      ctx.shadowBlur = 15;
    } else if (isTetherEdge) {
      // High-voltage, buzzing exposed tether line
      ctx.strokeStyle = '#ffb700';
      ctx.lineWidth = 3;
      ctx.shadowColor = '#ffb700';
      ctx.shadowBlur = 12;
    } else if (from.status === 'foothold' && to.status === 'foothold') {
      // Covert/encrypted connection between footholds (cool cyan/green pulse)
      ctx.strokeStyle = 'rgba(0, 255, 102, 0.4)';
      ctx.lineWidth = 2;
      ctx.shadowColor = '#00ff66';
      ctx.shadowBlur = 4;
    } else {
      // Standard revealed conduit
      ctx.strokeStyle = 'rgba(70, 90, 130, 0.35)';
      ctx.lineWidth = 1.5;
      ctx.shadowBlur = 0;
    }

    ctx.beginPath();
    ctx.moveTo(fx, fy);
    ctx.lineTo(tx, ty);
    ctx.stroke();

    // Reset shadow
    ctx.shadowBlur = 0;
  }

  // Draw ICE Patrols (Dwelling on nodes or migrating along conduits)
  for (const ice of STATE.ice) {
    let ix, iy;
    if (ice.targetNodeId) {
      // In transit along wire
      const from = STATE.nodes[ice.currentNodeId];
      const to = STATE.nodes[ice.targetNodeId];
      if (!from.revealed && !to.revealed) continue;
      const fx = from.x * w; const fy = from.y * h;
      const tx = to.x * w; const ty = to.y * h;
      ix = fx + (tx - fx) * ice.transitProgress;
      iy = fy + (ty - fy) * ice.transitProgress;
    } else {
      // Dwelling on node
      const node = STATE.nodes[ice.currentNodeId];
      if (!node.revealed) continue;
      ix = node.x * w;
      iy = node.y * h;
    }

    // Draw sharp menacing diamond or scanning halo
    ctx.save();
    ctx.translate(ix, iy);
    ctx.rotate(t * 3);
    ctx.strokeStyle = '#ff2255';
    ctx.lineWidth = 2;
    ctx.shadowColor = '#ff2255';
    ctx.shadowBlur = 12;

    if (!ice.targetNodeId) {
      // Dwelling on node: sharp scanner ring
      ctx.strokeRect(-12, -12, 24, 24);
      ctx.rotate(-t * 6);
      drawPolygon(ctx, 0, 0, 8, 3);
    } else {
      // In transit: swift needle diamond
      ctx.strokeRect(-6, -6, 12, 12);
    }
    ctx.restore();
  }

  // Draw Nodes
  for (const n of Object.values(STATE.nodes)) {
    if (!n.revealed) continue; // Fog of war!

    const nx = n.x * w;
    const ny = n.y * h;

    ctx.save();
    ctx.translate(nx, ny);

    if (n.status === 'foothold') {
      // Foothold: concentric resonant green hexagon
      ctx.strokeStyle = '#00ff66';
      ctx.shadowColor = '#00ff66';
      ctx.shadowBlur = 10;
      ctx.lineWidth = 2;
      drawPolygon(ctx, 0, 0, 16, 6);
      drawPolygon(ctx, 0, 0, 10, 6);

      // Rotating inner radar pip
      ctx.rotate(t * 1.5);
      ctx.strokeRect(-2, -2, 4, 4);
    } else if (n.kind === 'target') {
      // Crypto-Vault: glowing amber octagonal safe
      ctx.strokeStyle = '#ffb700';
      ctx.shadowColor = '#ffb700';
      ctx.shadowBlur = 12;
      ctx.lineWidth = 2;
      drawPolygon(ctx, 0, 0, 16, 8);
      drawPolygon(ctx, 0, 0, 8, 4);
    } else if (n.kind === 'conduit') {
      // Open ground / conduit: small diamond relay pip
      const isTarget = STATE.activeTarget === n.id;
      ctx.strokeStyle = isTarget ? '#ffb700' : 'rgba(0, 229, 255, 0.6)';
      ctx.shadowColor = ctx.strokeStyle;
      ctx.shadowBlur = isTarget ? 10 : 2;
      ctx.lineWidth = 1.5;
      drawPolygon(ctx, 0, 0, 10, 4);
    } else {
      // Standard anchor candidate: cyan square
      const isTarget = STATE.activeTarget === n.id;
      ctx.strokeStyle = isTarget ? '#ffb700' : '#00e5ff';
      ctx.shadowColor = ctx.strokeStyle;
      ctx.shadowBlur = isTarget ? 14 : 5;
      ctx.lineWidth = isTarget ? 2.5 : 1.5;
      drawPolygon(ctx, 0, 0, 14, 4);
    }

    // Active Hack / Siphon Progress Radial Ring
    if (STATE.activeOp && STATE.activeOp.targetId === n.id) {
      const p = STATE.activeOp.progress;
      ctx.strokeStyle = STATE.activeOp.type === 'foothold' ? '#00ff66' : '#ffb700';
      ctx.shadowColor = ctx.strokeStyle;
      ctx.shadowBlur = 15;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, 24, -Math.PI / 2, -Math.PI / 2 + p * 2 * Math.PI);
      ctx.stroke();

      // Pulsing crosshairs
      ctx.strokeRect(-20, -20, 40, 40);
    }

    ctx.restore();

    // Node label
    ctx.font = '11px monospace';
    ctx.fillStyle = n.status === 'foothold' ? '#00ff66' : (n.kind === 'target' ? '#ffb700' : '#c8d1e0');
    ctx.shadowBlur = 0;
    const kindTag = n.kind === 'conduit' ? '[conduit]' : (n.kind === 'target' ? `[¢${n.credits||0}]` : `[${n.status}]`);
    ctx.fillText(`${n.id} ${kindTag}`, nx + 20, ny + 4);
  }
}

function isEdgeInPath(a, b, path) {
  if (!path || path.length < 2) return false;
  for (let i = 0; i < path.length - 1; i++) {
    const p1 = path[i];
    const p2 = path[i+1];
    if ((p1 === a && p2 === b) || (p1 === b && p2 === a)) return true;
  }
  return false;
}

function drawPolygon(c, x, y, radius, sides) {
  c.beginPath();
  for (let i = 0; i < sides; i++) {
    const angle = (i * 2 * Math.PI) / sides;
    const px = x + radius * Math.cos(angle);
    const py = y + radius * Math.sin(angle);
    if (i === 0) c.moveTo(px, py);
    else c.lineTo(px, py);
  }
  c.closePath();
  c.stroke();
}

function loop(now) {
  const dt = (now - lastTime) * 0.001;
  lastTime = now;
  update(dt);
  render();
  requestAnimationFrame(loop);
}

// Boot
log('STARNET // TETHER-RIG INITIALIZED.', 'system');
log('Foothold established at WAN GATEWAY [gw].', 'success');
log('Type "help" for command instructions. Try: "tether dmz-switch"', 'system');
requestAnimationFrame(loop);

// ---------------------------------------------------------------------
// Agent Playtest API Bridge (Exposed on window)
// Allows headless browser agents to inspect telemetry and dispatch actions
// ---------------------------------------------------------------------
window.starnet = {
  // Command execution
  command(cmd) {
    handleCommand(cmd);
    return this.getState();
  },
  // Hold-to-sustain execution (simulates player pressing and holding enter)
  startHold() {
    if (STATE.waitingForHold) {
      STATE.isHolding = true;
      log(`[AGENT HOLD] Sustaining connection via agentic bridge...`, 'action');
    }
    return this.getState();
  },
  releaseHold() {
    if (STATE.isHolding) {
      STATE.isHolding = false;
      if (STATE.activeOp) {
        log(`[AGENT RELEASE] Sustained hold released by agent.`, 'warn');
        STATE.activeOp = null;
        STATE.activeTether = null;
        STATE.activeTarget = null;
      }
      STATE.waitingForHold = false;
    }
    return this.getState();
  },
  altFire() {
    triggerAltFire();
    return this.getState();
  },
  // Full structured state inspection
  getState() {
    return {
      alert: STATE.alert,
      wallet: STATE.wallet,
      deckIntegrity: STATE.deckIntegrity,
      activeTarget: STATE.activeTarget,
      activeTether: STATE.activeTether,
      activeOp: STATE.activeOp,
      waitingForHold: STATE.waitingForHold,
      isHolding: STATE.isHolding,
      traceRoute: STATE.traceRoute,
      nodes: Object.fromEntries(
        Object.entries(STATE.nodes).map(([id, n]) => [
          id,
          {
            id: n.id,
            label: n.label,
            kind: n.kind,
            status: n.status,
            revealed: n.revealed,
            credits: n.credits
          }
        ])
      ),
      ice: STATE.ice.map(i => ({
        id: i.id,
        currentNodeId: i.currentNodeId,
        targetNodeId: i.targetNodeId,
        dwellTime: Math.round(i.dwellTime * 10) / 10,
        inTransit: !!i.targetNodeId
      }))
    };
  },
  // Get recent log lines
  getLogs(tail = 15) {
    const lines = Array.from(document.querySelectorAll('.log-line'));
    return lines.slice(-tail).map(el => el.textContent);
  }
};
