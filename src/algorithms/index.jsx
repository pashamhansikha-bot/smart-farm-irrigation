// ============================================================
//  SMART FARM — AI ALGORITHM ENGINE (Pure JavaScript)
//  Covers: A*, UCS, Greedy Best-First, BFS, DFS, Backtracking
// ============================================================

// ── Helpers ──────────────────────────────────────────────────
export const CELL = { EMPTY: 0, FIELD: 1, SOURCE: 2, OBSTACLE: 3, PIPE: 4 };

export function manhattanDist(a, b) {
  return Math.abs(a.row - b.row) + Math.abs(a.col - b.col);
}

function neighbors(grid, row, col) {
  const dirs = [[-1,0],[1,0],[0,-1],[0,1]];
  const result = [];
  for (const [dr, dc] of dirs) {
    const r = row + dr, c = col + dc;
    if (r >= 0 && r < grid.length && c >= 0 && c < grid[0].length
        && grid[r][c] !== CELL.OBSTACLE) {
      result.push({ row: r, col: c });
    }
  }
  return result;
}

function key(r, c) { return `${r},${c}`; }

// ── Priority Queue (Min-Heap) ─────────────────────────────────
class MinHeap {
  constructor() { this.heap = []; }
  push(item) {
    this.heap.push(item);
    this._up(this.heap.length - 1);
  }
  pop() {
    const top = this.heap[0];
    const last = this.heap.pop();
    if (this.heap.length) { this.heap[0] = last; this._down(0); }
    return top;
  }
  _up(i) {
    while (i > 0) {
      const p = Math.floor((i - 1) / 2);
      if (this.heap[p].f <= this.heap[i].f) break;
      [this.heap[p], this.heap[i]] = [this.heap[i], this.heap[p]];
      i = p;
    }
  }
  _down(i) {
    const n = this.heap.length;
    while (true) {
      let s = i, l = 2*i+1, r = 2*i+2;
      if (l < n && this.heap[l].f < this.heap[s].f) s = l;
      if (r < n && this.heap[r].f < this.heap[s].f) s = r;
      if (s === i) break;
      [this.heap[s], this.heap[i]] = [this.heap[i], this.heap[s]];
      i = s;
    }
  }
  get size() { return this.heap.length; }
}

function reconstructPath(cameFrom, endKey) {
  const path = [];
  let cur = endKey;
  while (cur) {
    const [r, c] = cur.split(',').map(Number);
    path.unshift({ row: r, col: c });
    cur = cameFrom[cur];
  }
  return path;
}

// ── A* Search ────────────────────────────────────────────────
export function astar(grid, start, goal) {
  const open = new MinHeap();
  const gScore = {};
  const cameFrom = {};
  const visited = [];
  const startKey = key(start.row, start.col);
  const goalKey  = key(goal.row,  goal.col);

  gScore[startKey] = 0;
  open.push({ f: manhattanDist(start, goal), row: start.row, col: start.col });

  while (open.size) {
    const cur = open.pop();
    const ck  = key(cur.row, cur.col);
    visited.push({ row: cur.row, col: cur.col });
    if (ck === goalKey) return { path: reconstructPath(cameFrom, goalKey), visited, algo: 'A*' };

    for (const nb of neighbors(grid, cur.row, cur.col)) {
      const nk = key(nb.row, nb.col);
      const tentG = (gScore[ck] ?? Infinity) + 1;
      if (tentG < (gScore[nk] ?? Infinity)) {
        gScore[nk] = tentG;
        cameFrom[nk] = ck;
        open.push({ f: tentG + manhattanDist(nb, goal), row: nb.row, col: nb.col });
      }
    }
  }
  return { path: [], visited, algo: 'A*' };
}

// ── UCS (Uniform Cost Search) ─────────────────────────────────
export function ucs(grid, start, goal) {
  const open = new MinHeap();
  const cost = {};
  const cameFrom = {};
  const visited = [];
  const startKey = key(start.row, start.col);
  const goalKey  = key(goal.row,  goal.col);

  cost[startKey] = 0;
  open.push({ f: 0, row: start.row, col: start.col });

  while (open.size) {
    const cur = open.pop();
    const ck  = key(cur.row, cur.col);
    visited.push({ row: cur.row, col: cur.col });
    if (ck === goalKey) return { path: reconstructPath(cameFrom, goalKey), visited, algo: 'UCS' };

    for (const nb of neighbors(grid, cur.row, cur.col)) {
      const nk = key(nb.row, nb.col);
      // Each step costs 1; obstacle avoidance already handled in neighbors()
      const newCost = (cost[ck] ?? Infinity) + 1;
      if (newCost < (cost[nk] ?? Infinity)) {
        cost[nk] = newCost;
        cameFrom[nk] = ck;
        open.push({ f: newCost, row: nb.row, col: nb.col });
      }
    }
  }
  return { path: [], visited, algo: 'UCS' };
}

// ── Greedy Best-First Search ──────────────────────────────────
export function greedy(grid, start, goal) {
  const open = new MinHeap();
  const cameFrom = {};
  const visited = [];
  const seenSet  = new Set();
  const goalKey  = key(goal.row, goal.col);

  open.push({ f: manhattanDist(start, goal), row: start.row, col: start.col });
  seenSet.add(key(start.row, start.col));

  while (open.size) {
    const cur = open.pop();
    const ck  = key(cur.row, cur.col);
    visited.push({ row: cur.row, col: cur.col });
    if (ck === goalKey) return { path: reconstructPath(cameFrom, goalKey), visited, algo: 'Greedy' };

    for (const nb of neighbors(grid, cur.row, cur.col)) {
      const nk = key(nb.row, nb.col);
      if (!seenSet.has(nk)) {
        seenSet.add(nk);
        cameFrom[nk] = ck;
        open.push({ f: manhattanDist(nb, goal), row: nb.row, col: nb.col });
      }
    }
  }
  return { path: [], visited, algo: 'Greedy' };
}

// ── BFS ───────────────────────────────────────────────────────
export function bfs(grid, start, goal) {
  const queue = [start];
  const cameFrom = {};
  const visited  = [];
  const seenSet  = new Set([key(start.row, start.col)]);
  const goalKey  = key(goal.row, goal.col);

  while (queue.length) {
    const cur = queue.shift();
    const ck  = key(cur.row, cur.col);
    visited.push({ row: cur.row, col: cur.col });
    if (ck === goalKey) return { path: reconstructPath(cameFrom, goalKey), visited, algo: 'BFS' };

    for (const nb of neighbors(grid, cur.row, cur.col)) {
      const nk = key(nb.row, nb.col);
      if (!seenSet.has(nk)) {
        seenSet.add(nk);
        cameFrom[nk] = ck;
        queue.push(nb);
      }
    }
  }
  return { path: [], visited, algo: 'BFS' };
}

// ── DFS ───────────────────────────────────────────────────────
export function dfs(grid, start, goal) {
  const stack    = [start];
  const cameFrom = {};
  const visited  = [];
  const seenSet  = new Set([key(start.row, start.col)]);
  const goalKey  = key(goal.row, goal.col);

  while (stack.length) {
    const cur = stack.pop();
    const ck  = key(cur.row, cur.col);
    visited.push({ row: cur.row, col: cur.col });
    if (ck === goalKey) return { path: reconstructPath(cameFrom, goalKey), visited, algo: 'DFS' };

    for (const nb of neighbors(grid, cur.row, cur.col)) {
      const nk = key(nb.row, nb.col);
      if (!seenSet.has(nk)) {
        seenSet.add(nk);
        cameFrom[nk] = ck;
        stack.push(nb);
      }
    }
  }
  return { path: [], visited, algo: 'DFS' };
}

// ── Backtracking — Irrigation Scheduler (CSP) ─────────────────
// Fields: [{id, name}]  adjacency: Set of "id1-id2" pairs
// Slots: number of time slots available
export function backtrackSchedule(fields, adjacency, slots) {
  const assignment = {};
  const steps = [];    // record each assign/unassign for animation

  function isConsistent(fieldId, slot) {
    for (const adj of adjacency) {
      const [a, b] = adj.split('-');
      const other = a === fieldId ? b : b === fieldId ? a : null;
      if (other && assignment[other] === slot) return false;
    }
    return true;
  }

  function bt(idx) {
    if (idx === fields.length) return true;
    const f = fields[idx];
    for (let s = 1; s <= slots; s++) {
      if (isConsistent(f.id, s)) {
        assignment[f.id] = s;
        steps.push({ action: 'assign', field: f.id, slot: s });
        if (bt(idx + 1)) return true;
        delete assignment[f.id];
        steps.push({ action: 'backtrack', field: f.id, slot: s });
      }
    }
    return false;
  }

  const solved = bt(0);
  return { solved, assignment, steps };
}

// ── Sudoku Zone Assigner ──────────────────────────────────────
// 9-cell pressure zone assignment (1-9 levels, no row/col/block repeat)
export function solveSudokuZones(board) {
  // board is 9x9 array, 0 = empty
  const b = board.map(r => [...r]);

  function isValid(r, c, num) {
    for (let i = 0; i < 9; i++) {
      if (b[r][i] === num) return false;
      if (b[i][c] === num) return false;
    }
    const br = Math.floor(r/3)*3, bc = Math.floor(c/3)*3;
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 3; j++)
        if (b[br+i][bc+j] === num) return false;
    return true;
  }

  function solve() {
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        if (b[r][c] === 0) {
          for (let n = 1; n <= 9; n++) {
            if (isValid(r, c, n)) {
              b[r][c] = n;
              if (solve()) return true;
              b[r][c] = 0;
            }
          }
          return false;
        }
      }
    }
    return true;
  }

  const solved = solve();
  return { solved, board: b };
}
