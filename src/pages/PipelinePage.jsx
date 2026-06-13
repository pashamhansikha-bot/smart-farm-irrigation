import React, { useState, useEffect, useRef } from 'react';
import { CELL, astar, ucs, greedy, bfs, dfs } from '../algorithms';

const CELL_SIZE = 40;

const ALGO_CONFIG = {
  'A*':     { fn: astar,  color: '#4ade80', desc: 'Optimal path using distance + heuristic' },
  'UCS':    { fn: ucs,    color: '#38bdf8', desc: 'Cost-optimal, expands cheapest node first' },
  'Greedy': { fn: greedy, color: '#fbbf24', desc: 'Fast but not always optimal — heuristic only' },
  'BFS':    { fn: bfs,    color: '#a78bfa', desc: 'Guarantees shortest path in unweighted grid' },
  'DFS':    { fn: dfs,    color: '#f87171', desc: 'Explores deep first — path may not be optimal' },
};

const CELL_BASE_COLOR = {
  [CELL.EMPTY]:    '#162116',
  [CELL.FIELD]:    '#166534',
  [CELL.SOURCE]:   '#0c4a6e',
  [CELL.OBSTACLE]: '#44403c',
};
const CELL_ICON = {
  [CELL.SOURCE]: '💧',
  [CELL.FIELD]:  '🌾',
  [CELL.OBSTACLE]: '🪨',
};

export default function PipelinePage({ grid }) {
  const [selectedAlgo, setSelectedAlgo] = useState('A*');
  const [targetCell, setTargetCell]     = useState(null);
  const [result, setResult]             = useState(null);
  const [animStep, setAnimStep]         = useState(0);
  const [running, setRunning]           = useState(false);
  const [compareAll, setCompareAll]     = useState(false);
  const [allResults, setAllResults]     = useState({});
  const timerRef = useRef(null);

  // Find water source
  const source = (() => {
    for (let r = 0; r < grid.length; r++)
      for (let c = 0; c < grid[0].length; c++)
        if (grid[r][c] === CELL.SOURCE) return { row: r, col: c };
    return null;
  })();

  const fields = (() => {
    const f = [];
    for (let r = 0; r < grid.length; r++)
      for (let c = 0; c < grid[0].length; c++)
        if (grid[r][c] === CELL.FIELD) f.push({ row: r, col: c });
    return f;
  })();

  useEffect(() => () => clearInterval(timerRef.current), []);

  function runAlgo() {
    if (!source) return alert('Place a 💧 Water Source on the farm layout first!');
    if (!targetCell) return alert('Click a 🌾 Field on the grid to set the target!');

    clearInterval(timerRef.current);
    const fn = ALGO_CONFIG[selectedAlgo].fn;
    const r = fn(grid, source, targetCell);
    setResult(r);
    setAnimStep(0);
    setRunning(true);

    let step = 0;
    timerRef.current = setInterval(() => {
      step++;
      setAnimStep(step);
      if (step >= r.visited.length + r.path.length) {
        clearInterval(timerRef.current);
        setRunning(false);
      }
    }, 40);
  }

  function runCompare() {
    if (!source) return alert('Place a 💧 Water Source first!');
    if (fields.length === 0) return alert('Place at least one 🌾 Field!');
    const target = fields[0];
    const results = {};
    for (const [name, cfg] of Object.entries(ALGO_CONFIG)) {
      const r = cfg.fn(grid, source, target);
      results[name] = { ...r, color: cfg.color };
    }
    setAllResults(results);
    setCompareAll(true);
  }

  function getCellStyle(r, c) {
    const base = CELL_BASE_COLOR[grid[r][c]] ?? '#162116';
    if (!result) return base;

    const visitedIdx = result.visited.findIndex(v => v.row === r && v.col === c);
    const pathIdx    = result.path.findIndex(p => p.row === r && p.col === c);

    if (pathIdx !== -1 && animStep >= result.visited.length + pathIdx)
      return ALGO_CONFIG[selectedAlgo].color;
    if (visitedIdx !== -1 && animStep > visitedIdx)
      return '#1a3a1a';
    return base;
  }

  return (
    <div style={styles.page}>
      <div style={styles.header}>
        <h2 style={styles.h2}>Pipeline Route Planner</h2>
        <p style={styles.sub}>Compare A*, UCS, Greedy, BFS, and DFS finding the water pipe path</p>
      </div>

      {!source && (
        <div style={styles.warning}>⚠️ No water source found. Go to Farm Layout and place a 💧 Source.</div>
      )}

      <div style={styles.main}>
        {/* Controls */}
        <div style={styles.sidebar}>
          <div style={styles.sectionLabel}>ALGORITHM</div>
          {Object.entries(ALGO_CONFIG).map(([name, cfg]) => (
            <button
              key={name}
              onClick={() => { setSelectedAlgo(name); setResult(null); setAnimStep(0); }}
              style={{
                ...styles.algoBtn,
                ...(selectedAlgo === name ? { borderColor: cfg.color, color: cfg.color, background: '#1a2e1a' } : {}),
              }}
            >
              <span style={{ ...styles.algoDot, background: cfg.color }} />
              <div>
                <div style={{ fontWeight: 700, fontSize: 14 }}>{name}</div>
                <div style={{ fontSize: 11, color: '#5a805a', marginTop: 2 }}>{cfg.desc}</div>
              </div>
            </button>
          ))}

          <div style={{ marginTop: 16 }}>
            <div style={styles.sectionLabel}>TARGET</div>
            <p style={{ fontSize: 12, color: '#5a805a', marginBottom: 8 }}>
              {targetCell ? `Field at (${targetCell.row}, ${targetCell.col})` : 'Click a 🌾 field on grid'}
            </p>
          </div>

          <button onClick={runAlgo} disabled={running || !source} style={styles.runBtn}>
            {running ? '⏳ Running…' : '▶ Run Algorithm'}
          </button>
          <button onClick={runCompare} style={{ ...styles.runBtn, background: '#0c2e4a', borderColor: '#38bdf8', color: '#38bdf8', marginTop: 8 }}>
            🔁 Compare All Algorithms
          </button>

          {result && !running && (
            <div style={styles.resultBox}>
              <div style={styles.sectionLabel}>RESULT</div>
              <div style={styles.resultRow}><span>Algorithm</span><span style={{ color: ALGO_CONFIG[selectedAlgo].color }}>{result.algo}</span></div>
              <div style={styles.resultRow}><span>Path length</span><span style={{ color: '#4ade80' }}>{result.path.length} cells</span></div>
              <div style={styles.resultRow}><span>Nodes explored</span><span style={{ color: '#fbbf24' }}>{result.visited.length}</span></div>
              <div style={styles.resultRow}><span>Path found</span><span style={{ color: result.path.length > 0 ? '#4ade80' : '#f87171' }}>{result.path.length > 0 ? 'Yes ✓' : 'No ✗'}</span></div>
            </div>
          )}
        </div>

        {/* Grid */}
        <div style={styles.gridArea}>
          {!compareAll ? (
            <>
              <div style={styles.gridLabel}>Click a 🌾 field to set as pipeline target</div>
              <div style={{ display: 'grid', gridTemplateColumns: `repeat(${grid[0]?.length ?? 14}, ${CELL_SIZE}px)`, gap: 2 }}>
                {grid.map((row, r) =>
                  row.map((cell, c) => {
                    const isTarget = targetCell?.row === r && targetCell?.col === c;
                    return (
                      <div
                        key={`${r}-${c}`}
                        onClick={() => { if (grid[r][c] === CELL.FIELD) { setTargetCell({ row: r, col: c }); setResult(null); } }}
                        style={{
                          width: CELL_SIZE, height: CELL_SIZE,
                          background: getCellStyle(r, c),
                          border: isTarget ? '2px solid #fbbf24' : '1px solid #1e341e',
                          borderRadius: 5,
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          fontSize: 16, cursor: grid[r][c] === CELL.FIELD ? 'pointer' : 'default',
                          transition: 'background 0.1s',
                          boxSizing: 'border-box',
                        }}
                      >
                        {CELL_ICON[cell] || ''}
                        {isTarget && <span style={{ fontSize: 8, position: 'absolute' }}>🎯</span>}
                      </div>
                    );
                  })
                )}
              </div>
              <div style={styles.legend}>
                <span style={styles.legendItem}><span style={{ ...styles.legendDot, background: '#1a3a1a' }} />Visited</span>
                <span style={styles.legendItem}><span style={{ ...styles.legendDot, background: ALGO_CONFIG[selectedAlgo].color }} />Path</span>
                <span style={styles.legendItem}><span style={{ ...styles.legendDot, background: '#44403c' }} />Obstacle</span>
              </div>
            </>
          ) : (
            <CompareView results={allResults} grid={grid} onClose={() => setCompareAll(false)} />
          )}
        </div>
      </div>
    </div>
  );
}

function CompareView({ results, grid, onClose }) {
  return (
    <div style={{ background: '#111d11', border: '1px solid #1e341e', borderRadius: 14, padding: 20 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <h3 style={{ color: '#e8f5e8', fontFamily: "'Space Grotesk',sans-serif" }}>Algorithm Comparison (to first field)</h3>
        <button onClick={onClose} style={{ background: 'none', border: '1px solid #2a4a2a', color: '#9dc49d', padding: '4px 12px', borderRadius: 8, cursor: 'pointer' }}>✕ Close</button>
      </div>
      <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
        {Object.entries(results).map(([name, r]) => (
          <div key={name} style={{ background: '#162116', border: `1px solid ${r.color}33`, borderRadius: 10, padding: 14, minWidth: 140 }}>
            <div style={{ color: r.color, fontWeight: 700, fontSize: 15, marginBottom: 8 }}>{name}</div>
            <div style={{ color: '#9dc49d', fontSize: 12 }}>Path: <strong style={{ color: '#e8f5e8' }}>{r.path.length} cells</strong></div>
            <div style={{ color: '#9dc49d', fontSize: 12 }}>Explored: <strong style={{ color: '#fbbf24' }}>{r.visited.length} nodes</strong></div>
            <div style={{ color: '#9dc49d', fontSize: 12 }}>Found: <strong style={{ color: r.path.length > 0 ? '#4ade80' : '#f87171' }}>{r.path.length > 0 ? 'Yes ✓' : 'No ✗'}</strong></div>
          </div>
        ))}
      </div>
      <p style={{ color: '#3a603a', fontSize: 12, marginTop: 12 }}>
        💡 A* and UCS always find the optimal (shortest) path. Greedy is faster but may not be optimal. DFS can find very long paths.
      </p>
    </div>
  );
}

const styles = {
  page: { padding: 24, maxWidth: 1200, margin: '0 auto' },
  header: { marginBottom: 24 },
  h2: { fontFamily: "'Space Grotesk',sans-serif", fontSize: 26, fontWeight: 700, color: '#e8f5e8', marginBottom: 4 },
  sub: { color: '#5a805a', fontSize: 14 },
  warning: { background: '#2a1a0a', border: '1px solid #f87171', borderRadius: 10, padding: '10px 16px', color: '#f87171', fontSize: 13, marginBottom: 20 },
  main: { display: 'flex', gap: 24, flexWrap: 'wrap', alignItems: 'flex-start' },
  sidebar: { width: 240, flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 8 },
  sectionLabel: { fontSize: 11, fontWeight: 600, color: '#3a603a', letterSpacing: 1, marginTop: 8 },
  algoBtn: {
    display: 'flex', alignItems: 'flex-start', gap: 10, padding: '10px 12px',
    background: '#162116', border: '1px solid #1e341e', borderRadius: 10,
    color: '#9dc49d', cursor: 'pointer', textAlign: 'left', width: '100%',
  },
  algoDot: { width: 10, height: 10, borderRadius: '50%', flexShrink: 0, marginTop: 3 },
  runBtn: {
    marginTop: 8, padding: '11px 0', background: '#1a3a1a', border: '1px solid #4ade80',
    borderRadius: 10, color: '#4ade80', fontSize: 14, fontWeight: 700, cursor: 'pointer', width: '100%',
  },
  resultBox: { background: '#0e1e0e', border: '1px solid #1e341e', borderRadius: 10, padding: 12, marginTop: 12 },
  resultRow: { display: 'flex', justifyContent: 'space-between', padding: '5px 0', borderBottom: '1px solid #1a2e1a', fontSize: 13, color: '#9dc49d' },
  gridArea: { flex: 1, overflowX: 'auto' },
  gridLabel: { color: '#3a603a', fontSize: 12, marginBottom: 8 },
  legend: { display: 'flex', gap: 16, marginTop: 10 },
  legendItem: { display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: '#5a805a' },
  legendDot: { width: 12, height: 12, borderRadius: 3, display: 'inline-block' },
};
