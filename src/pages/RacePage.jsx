import React, { useState, useEffect, useRef } from 'react';
import { CELL, astar, ucs, greedy, bfs, dfs } from '../algorithms';

const CELL_SIZE = 36;

const ALGOS = [
  { name: 'A*',     fn: astar,  color: '#4ade80', desc: 'Optimal + heuristic' },
  { name: 'UCS',    fn: ucs,    color: '#38bdf8', desc: 'Cost-optimal'        },
  { name: 'Greedy', fn: greedy, color: '#fbbf24', desc: 'Heuristic only'      },
  { name: 'BFS',    fn: bfs,    color: '#a78bfa', desc: 'Shortest (unweighted)'},
  { name: 'DFS',    fn: dfs,    color: '#f87171', desc: 'Deep-first explore'  },
];

const CELL_BASE = {
  [CELL.EMPTY]:    '#162116',
  [CELL.FIELD]:    '#166534',
  [CELL.SOURCE]:   '#0c4a6e',
  [CELL.OBSTACLE]: '#44403c',
};
const CELL_ICON = {
  [CELL.SOURCE]:   '💧',
  [CELL.FIELD]:    '🌾',
  [CELL.OBSTACLE]: '🪨',
};

const SPEED_MS = { Slow: 80, Normal: 35, Fast: 10 };

export default function RacePage({ grid }) {
  const [target,   setTarget]   = useState(null);
  const [results,  setResults]  = useState({});   // name → { path, visited, algo }
  const [steps,    setSteps]    = useState({});   // name → animStep number
  const [running,  setRunning]  = useState(false);
  const [done,     setDone]     = useState(false);
  const [speed,    setSpeed]    = useState('Normal');
  const [winner,   setWinner]   = useState(null);
  const timers = useRef({});

  // Find source
  const source = (() => {
    for (let r = 0; r < grid.length; r++)
      for (let c = 0; c < grid[0].length; c++)
        if (grid[r][c] === CELL.SOURCE) return { row: r, col: c };
    return null;
  })();

  useEffect(() => () => Object.values(timers.current).forEach(clearInterval), []);

  function startRace() {
    if (!source) return alert('Place a 💧 Water Source on Farm Layout first!');
    if (!target)  return alert('Click a 🌾 Field on the grid to set the target!');

    // Clear previous
    Object.values(timers.current).forEach(clearInterval);
    setDone(false); setWinner(null);

    // Run all algos instantly to get full paths
    const res = {};
    ALGOS.forEach(a => {
      res[a.name] = a.fn(grid, source, target);
    });
    setResults(res);

    // Reset steps
    const initSteps = {};
    ALGOS.forEach(a => { initSteps[a.name] = 0; });
    setSteps(initSteps);
    setRunning(true);

    const ms = SPEED_MS[speed];
    const finishedAlgos = new Set();

    ALGOS.forEach(algo => {
      const r = res[algo.name];
      const total = r.visited.length + r.path.length;
      let step = 0;

      timers.current[algo.name] = setInterval(() => {
        step++;
        setSteps(prev => ({ ...prev, [algo.name]: step }));

        if (step >= total) {
          clearInterval(timers.current[algo.name]);
          finishedAlgos.add(algo.name);

          // First one to finish path wins
          if (!winner && r.path.length > 0) {
            setWinner(algo.name);
          }

          if (finishedAlgos.size === ALGOS.length) {
            setRunning(false);
            setDone(true);
          }
        }
      }, ms);
    });
  }

  function reset() {
    Object.values(timers.current).forEach(clearInterval);
    setResults({}); setSteps({}); setRunning(false); setDone(false); setWinner(null);
  }

  function getCellColor(r, c, algoName) {
    const base = CELL_BASE[grid[r][c]] ?? '#162116';
    const res  = results[algoName];
    if (!res) return base;
    const step = steps[algoName] ?? 0;
    const algo = ALGOS.find(a => a.name === algoName);

    const visitedIdx = res.visited.findIndex(v => v.row === r && v.col === c);
    const pathIdx    = res.path.findIndex(p => p.row === r && p.col === c);

    if (pathIdx !== -1 && step >= res.visited.length + pathIdx)
      return algo.color;
    if (visitedIdx !== -1 && step > visitedIdx)
      return '#1a3a1a';
    return base;
  }

  // Progress bar for each algo
  function getProgress(algoName) {
    const res = results[algoName];
    if (!res) return 0;
    const total = res.visited.length + res.path.length;
    return Math.min(100, Math.round(((steps[algoName] ?? 0) / total) * 100));
  }

  const cols = grid[0]?.length ?? 14;

  return (
    <div style={s.page}>
      <div style={s.header}>
        <h2 style={s.h2}>Algorithm Race Mode 🏁</h2>
        <p style={s.sub}>All 5 algorithms run simultaneously — watch which finds the path first</p>
      </div>

      {!source && (
        <div style={s.warn}>⚠️ No water source found. Go to Farm Layout and place a 💧 Source.</div>
      )}

      <div style={s.layout}>
        {/* Controls sidebar */}
        <div style={s.sidebar}>
          <div style={s.sectionLabel}>TARGET FIELD</div>
          <p style={{ fontSize: 12, color: '#5a805a', marginBottom: 8 }}>
            {target ? `Field at (${target.row}, ${target.col})` : 'Click a 🌾 on the grid →'}
          </p>

          <div style={s.sectionLabel}>SPEED</div>
          <div style={{ display: 'flex', gap: 6, marginBottom: 12 }}>
            {Object.keys(SPEED_MS).map(sp => (
              <button key={sp} onClick={() => setSpeed(sp)}
                style={{ ...s.speedBtn, ...(speed === sp ? s.speedActive : {}) }}>
                {sp}
              </button>
            ))}
          </div>

          <button onClick={startRace} disabled={running || !source} style={s.raceBtn}>
            {running ? '🏃 Racing…' : '🏁 Start Race'}
          </button>
          <button onClick={reset} style={s.resetBtn}>↺ Reset</button>

          {/* Live progress bars */}
          <div style={{ marginTop: 16 }}>
            <div style={s.sectionLabel}>LIVE PROGRESS</div>
            {ALGOS.map(algo => {
              const pct  = getProgress(algo.name);
              const res  = results[algo.name];
              const isWinner = winner === algo.name;
              return (
                <div key={algo.name} style={{ marginBottom: 10 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 3 }}>
                    <span style={{ fontSize: 12, color: algo.color, fontWeight: 700 }}>
                      {algo.name} {isWinner && '🏆'}
                    </span>
                    <span style={{ fontSize: 11, color: '#5a805a' }}>{pct}%</span>
                  </div>
                  <div style={s.progTrack}>
                    <div style={{ ...s.progFill, width: `${pct}%`, background: algo.color }} />
                  </div>
                  {done && res && (
                    <div style={{ fontSize: 10, color: '#5a805a', marginTop: 2 }}>
                      Path: {res.path.length} cells · Explored: {res.visited.length} nodes
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Winner announcement */}
          {winner && (
            <div style={{ ...s.winnerCard, borderColor: ALGOS.find(a => a.name === winner)?.color + '66' }}>
              <div style={{ fontSize: 22 }}>🏆</div>
              <div style={{ color: ALGOS.find(a => a.name === winner)?.color, fontWeight: 700, fontSize: 16 }}>
                {winner} wins!
              </div>
              <div style={{ fontSize: 11, color: '#5a805a', marginTop: 2 }}>
                First to complete the path
              </div>
            </div>
          )}
        </div>

        {/* Right — grids */}
        <div style={s.gridsArea}>
          {/* Single grid row label */}
          <div style={s.gridHint}>Click a 🌾 field to set race target</div>

          {/* 5 mini grids in a wrap layout */}
          <div style={s.gridsWrap}>
            {ALGOS.map(algo => (
              <div key={algo.name} style={s.gridCard}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                  <span style={{ ...s.algoDot, background: algo.color }} />
                  <span style={{ color: algo.color, fontWeight: 700, fontSize: 14 }}>{algo.name}</span>
                  <span style={{ fontSize: 11, color: '#5a805a' }}>{algo.desc}</span>
                  {winner === algo.name && <span style={{ fontSize: 12 }}>🏆</span>}
                </div>

                {/* Mini grid */}
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: `repeat(${cols}, ${CELL_SIZE}px)`,
                  gap: 1,
                  overflowX: 'auto',
                }}>
                  {grid.map((row, r) =>
                    row.map((cell, c) => {
                      const isTarget = target?.row === r && target?.col === c;
                      return (
                        <div
                          key={`${r}-${c}`}
                          onClick={() => {
                            if (grid[r][c] === CELL.FIELD && !running) {
                              setTarget({ row: r, col: c });
                              reset();
                            }
                          }}
                          style={{
                            width: CELL_SIZE, height: CELL_SIZE,
                            background: getCellColor(r, c, algo.name),
                            border: isTarget ? `2px solid ${algo.color}` : '1px solid #1a2a1a',
                            borderRadius: 3,
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            fontSize: 13,
                            cursor: grid[r][c] === CELL.FIELD && !running ? 'pointer' : 'default',
                            transition: 'background 0.08s',
                            boxSizing: 'border-box',
                          }}
                        >
                          {CELL_ICON[cell] || ''}
                        </div>
                      );
                    })
                  )}
                </div>

                {/* Per-algo stats */}
                {done && results[algo.name] && (
                  <div style={s.statRow}>
                    <span style={{ color: '#5a805a', fontSize: 11 }}>Path</span>
                    <span style={{ color: algo.color, fontWeight: 700, fontSize: 12 }}>
                      {results[algo.name].path.length} cells
                    </span>
                    <span style={{ color: '#5a805a', fontSize: 11 }}>Explored</span>
                    <span style={{ color: '#fbbf24', fontWeight: 700, fontSize: 12 }}>
                      {results[algo.name].visited.length}
                    </span>
                    <span style={{ color: '#5a805a', fontSize: 11 }}>Optimal?</span>
                    <span style={{ fontSize: 12, color: ['A*','BFS','UCS'].includes(algo.name) ? '#4ade80' : '#f87171' }}>
                      {['A*','BFS','UCS'].includes(algo.name) ? '✓ Yes' : '✗ No'}
                    </span>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Final comparison table */}
          {done && (
            <div style={s.tableCard}>
              <div style={s.sectionLabel}>RACE RESULTS — FINAL COMPARISON</div>
              <table style={s.table}>
                <thead>
                  <tr>
                    {['Algorithm','Type','Path length','Nodes explored','Optimal?','Winner?'].map(h => (
                      <th key={h} style={s.th}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {ALGOS.map(algo => {
                    const res = results[algo.name];
                    const isW = winner === algo.name;
                    return (
                      <tr key={algo.name} style={{ background: isW ? '#1a2e1a' : 'transparent' }}>
                        <td style={{ ...s.td, color: algo.color, fontWeight: 700 }}>{algo.name}</td>
                        <td style={s.td}>{['A*','Greedy'].includes(algo.name) ? 'Informed' : algo.name === 'UCS' ? 'Uninformed' : 'Uninformed'}</td>
                        <td style={{ ...s.td, color: '#4ade80' }}>{res?.path.length ?? '—'}</td>
                        <td style={{ ...s.td, color: '#fbbf24' }}>{res?.visited.length ?? '—'}</td>
                        <td style={{ ...s.td, color: ['A*','BFS','UCS'].includes(algo.name) ? '#4ade80' : '#f87171' }}>
                          {['A*','BFS','UCS'].includes(algo.name) ? '✓ Yes' : '✗ No'}
                        </td>
                        <td style={s.td}>{isW ? '🏆 Yes' : '—'}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              <p style={{ fontSize: 11, color: '#3a603a', marginTop: 10 }}>
                💡 A* and BFS find the same optimal path length. A* explores fewer nodes because the heuristic guides it. DFS may find a longer path.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

const s = {
  page: { padding: 24, maxWidth: 1400, margin: '0 auto' },
  header: { marginBottom: 20 },
  h2: { fontFamily: "'Space Grotesk',sans-serif", fontSize: 26, fontWeight: 700, color: '#e8f5e8', marginBottom: 4 },
  sub: { color: '#5a805a', fontSize: 14 },
  warn: { background: '#2a1a0a', border: '1px solid #f87171', borderRadius: 10, padding: '10px 16px', color: '#f87171', fontSize: 13, marginBottom: 20 },
  layout: { display: 'flex', gap: 20, alignItems: 'flex-start', flexWrap: 'wrap' },
  sidebar: { width: 220, flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 6 },
  sectionLabel: { fontSize: 11, fontWeight: 600, color: '#3a603a', letterSpacing: 1, marginTop: 8, marginBottom: 4, display: 'block' },
  speedBtn: { padding: '5px 12px', background: '#162116', border: '1px solid #1e341e', borderRadius: 8, color: '#5a805a', fontSize: 12, cursor: 'pointer' },
  speedActive: { borderColor: '#4ade80', color: '#4ade80', background: '#1a3a1a' },
  raceBtn: { padding: '11px 0', background: '#1a3a1a', border: '1px solid #4ade80', borderRadius: 10, color: '#4ade80', fontSize: 14, fontWeight: 700, cursor: 'pointer', width: '100%', marginTop: 4 },
  resetBtn: { padding: '8px 0', background: '#162116', border: '1px solid #1e341e', borderRadius: 10, color: '#9dc49d', fontSize: 13, cursor: 'pointer', width: '100%', marginTop: 6 },
  progTrack: { height: 6, background: '#162116', borderRadius: 3, overflow: 'hidden' },
  progFill: { height: '100%', borderRadius: 3, transition: 'width 0.1s linear' },
  winnerCard: { background: '#0e1e0e', border: '1px solid', borderRadius: 12, padding: '14px', textAlign: 'center', marginTop: 8, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 },
  algoDot: { width: 10, height: 10, borderRadius: '50%', flexShrink: 0, display: 'inline-block' },
  gridsArea: { flex: 1, minWidth: 0 },
  gridHint: { fontSize: 12, color: '#3a603a', marginBottom: 12 },
  gridsWrap: { display: 'flex', flexDirection: 'column', gap: 16 },
  gridCard: { background: '#111d11', border: '1px solid #1e341e', borderRadius: 12, padding: '14px 16px', overflowX: 'auto' },
  statRow: { display: 'flex', gap: 16, marginTop: 8, flexWrap: 'wrap', alignItems: 'center' },
  tableCard: { background: '#111d11', border: '1px solid #1e341e', borderRadius: 12, padding: '16px', marginTop: 16 },
  table: { width: '100%', borderCollapse: 'collapse', fontSize: 13 },
  th: { padding: '8px 12px', background: '#0e1e0e', color: '#9dc49d', fontWeight: 600, textAlign: 'left', border: '1px solid #1e341e' },
  td: { padding: '8px 12px', color: '#9dc49d', border: '1px solid #1a2e1a' },
};
