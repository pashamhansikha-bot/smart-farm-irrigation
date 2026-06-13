import React, { useState, useCallback } from 'react';
import { CELL } from '../algorithms';

const ROWS = 10, COLS = 14;
const CELL_SIZE = 48;

const TOOLS = [
  { id: CELL.SOURCE,   label: '💧 Water Source', color: '#38bdf8', desc: 'Place water source' },
  { id: CELL.FIELD,    label: '🌾 Field',         color: '#4ade80', desc: 'Mark crop field'   },
  { id: CELL.OBSTACLE, label: '🪨 Obstacle',       color: '#78716c', desc: 'Add rock/wall'     },
  { id: CELL.EMPTY,    label: '🧹 Erase',          color: '#374151', desc: 'Erase cell'        },
];

const CELL_COLORS = {
  [CELL.EMPTY]:    '#162116',
  [CELL.FIELD]:    '#166534',
  [CELL.SOURCE]:   '#0c4a6e',
  [CELL.OBSTACLE]: '#44403c',
  [CELL.PIPE]:     '#713f12',
};

const CELL_ICONS = {
  [CELL.FIELD]:    '🌾',
  [CELL.SOURCE]:   '💧',
  [CELL.OBSTACLE]: '🪨',
};

function makeGrid() {
  return Array.from({ length: ROWS }, () => Array(COLS).fill(CELL.EMPTY));
}

function addDefaultLayout(grid) {
  const g = grid.map(r => [...r]);
  // Water source
  g[4][1] = CELL.SOURCE;
  // Fields scattered around
  const fields = [[1,4],[1,8],[1,11],[3,6],[3,11],[5,4],[5,9],[7,3],[7,7],[7,11],[9,5],[9,10]];
  fields.forEach(([r,c]) => { g[r][c] = CELL.FIELD; });
  // Obstacles
  [[2,2],[2,3],[6,6],[6,7],[4,10],[8,9]].forEach(([r,c]) => { g[r][c] = CELL.OBSTACLE; });
  return g;
}

export default function LayoutPage({ grid, setGrid }) {
  const [tool, setTool]   = useState(CELL.FIELD);
  const [dragging, setDragging] = useState(false);

  const paint = useCallback((r, c) => {
    setGrid(prev => {
      const g = prev.map(row => [...row]);
      // Only one source allowed
      if (tool === CELL.SOURCE) {
        for (let i = 0; i < ROWS; i++)
          for (let j = 0; j < COLS; j++)
            if (g[i][j] === CELL.SOURCE) g[i][j] = CELL.EMPTY;
      }
      g[r][c] = tool;
      return g;
    });
  }, [tool, setGrid]);

  const fieldCount = grid.flat().filter(c => c === CELL.FIELD).length;
  const hasSource  = grid.flat().some(c => c === CELL.SOURCE);

  return (
    <div style={styles.page}>
      <div style={styles.header}>
        <h2 style={styles.h2}>Farm Layout Designer</h2>
        <p style={styles.sub}>Draw your farm grid — place water source, fields, and obstacles</p>
      </div>

      <div style={styles.main}>
        {/* Toolbar */}
        <div style={styles.sidebar}>
          <div style={styles.sectionLabel}>DRAW TOOL</div>
          {TOOLS.map(t => (
            <button
              key={t.id}
              onClick={() => setTool(t.id)}
              style={{
                ...styles.toolBtn,
                ...(tool === t.id ? { ...styles.toolBtnActive, borderColor: t.color, color: t.color } : {}),
              }}
            >
              <span style={{ ...styles.toolDot, background: t.color }} />
              <div>
                <div style={styles.toolLabel}>{t.label}</div>
                <div style={styles.toolDesc}>{t.desc}</div>
              </div>
            </button>
          ))}

          <div style={{ marginTop: 24 }}>
            <div style={styles.sectionLabel}>STATS</div>
            <div style={styles.stat}>
              <span>💧 Water Source</span>
              <span style={{ color: hasSource ? '#4ade80' : '#f87171' }}>{hasSource ? 'Placed ✓' : 'Missing!'}</span>
            </div>
            <div style={styles.stat}>
              <span>🌾 Fields</span>
              <span style={{ color: '#4ade80' }}>{fieldCount}</span>
            </div>
          </div>

          <button
            style={styles.resetBtn}
            onClick={() => setGrid(addDefaultLayout(makeGrid()))}
          >🔄 Load Example Farm</button>
          <button
            style={{ ...styles.resetBtn, background: '#1a1a1a', marginTop: 8 }}
            onClick={() => setGrid(makeGrid())}
          >🗑️ Clear Grid</button>
        </div>

        {/* Grid */}
        <div style={styles.gridWrap}>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: `repeat(${COLS}, ${CELL_SIZE}px)`,
              gap: 2,
              userSelect: 'none',
            }}
            onMouseLeave={() => setDragging(false)}
          >
            {grid.map((row, r) =>
              row.map((cell, c) => (
                <div
                  key={`${r}-${c}`}
                  style={{
                    width: CELL_SIZE, height: CELL_SIZE,
                    background: CELL_COLORS[cell] ?? CELL_COLORS[0],
                    border: '1px solid #1e341e',
                    borderRadius: 6,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 18, cursor: 'crosshair',
                    transition: 'background 0.1s',
                  }}
                  onMouseDown={() => { setDragging(true); paint(r, c); }}
                  onMouseEnter={() => { if (dragging) paint(r, c); }}
                  onMouseUp={() => setDragging(false)}
                >
                  {CELL_ICONS[cell] || ''}
                </div>
              ))
            )}
          </div>
          <p style={styles.gridHint}>Click or drag to paint cells</p>
        </div>
      </div>
    </div>
  );
}

export { makeGrid, addDefaultLayout };

const styles = {
  page: { padding: 24, maxWidth: 1200, margin: '0 auto' },
  header: { marginBottom: 24 },
  h2: { fontFamily: "'Space Grotesk',sans-serif", fontSize: 26, fontWeight: 700, color: '#e8f5e8', marginBottom: 4 },
  sub: { color: '#5a805a', fontSize: 14 },
  main: { display: 'flex', gap: 24, flexWrap: 'wrap' },
  sidebar: { width: 220, flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 8 },
  sectionLabel: { fontSize: 11, fontWeight: 600, color: '#3a603a', letterSpacing: 1, marginBottom: 4, marginTop: 8 },
  toolBtn: {
    display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px',
    background: '#162116', border: '1px solid #1e341e', borderRadius: 10,
    color: '#9dc49d', cursor: 'pointer', textAlign: 'left', width: '100%',
    transition: 'all 0.15s',
  },
  toolBtnActive: { background: '#1a2e1a' },
  toolDot: { width: 10, height: 10, borderRadius: '50%', flexShrink: 0 },
  toolLabel: { fontSize: 13, fontWeight: 600 },
  toolDesc: { fontSize: 11, color: '#5a805a', marginTop: 1 },
  stat: { display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #1e341e', fontSize: 13, color: '#9dc49d' },
  resetBtn: {
    marginTop: 16, padding: '10px 0', background: '#1a3a1a', border: '1px solid #2a4a2a',
    borderRadius: 10, color: '#4ade80', fontSize: 13, fontWeight: 600, cursor: 'pointer', width: '100%',
  },
  gridWrap: { flex: 1, overflowX: 'auto' },
  gridHint: { marginTop: 12, color: '#3a603a', fontSize: 12, textAlign: 'center' },
};
