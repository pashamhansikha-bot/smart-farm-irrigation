import React, { useState } from 'react';
import { solveSudokuZones } from '../algorithms';

const PRESSURE_COLORS = [
  '',
  '#14532d','#166534','#15803d','#16a34a',
  '#22c55e','#4ade80','#86efac','#bbf7d0','#dcfce7',
];
const PRESSURE_LABEL = ['','Very Low','Low','Below Avg','Avg','Above Avg','Good','High','Very High','Max'];

const EXAMPLE_BOARD = [
  [5,3,0, 0,7,0, 0,0,0],
  [6,0,0, 1,9,5, 0,0,0],
  [0,9,8, 0,0,0, 0,6,0],
  [8,0,0, 0,6,0, 0,0,3],
  [4,0,0, 8,0,3, 0,0,1],
  [7,0,0, 0,2,0, 0,0,6],
  [0,6,0, 0,0,0, 2,8,0],
  [0,0,0, 4,1,9, 0,0,5],
  [0,0,0, 0,8,0, 0,7,9],
];

export default function ZonesPage() {
  const [board, setBoard]   = useState(EXAMPLE_BOARD.map(r => [...r]));
  const [solved, setSolved] = useState(null);
  const [solving, setSolving] = useState(false);
  const [original] = useState(EXAMPLE_BOARD.map(r => [...r]));

  function handleCell(r, c, val) {
    const n = parseInt(val) || 0;
    if (n < 0 || n > 9) return;
    const nb = board.map(row => [...row]);
    nb[r][c] = n;
    setBoard(nb);
    setSolved(null);
  }

  function solve() {
    setSolving(true);
    setTimeout(() => {
      const result = solveSudokuZones(board);
      setSolved(result);
      setSolving(false);
    }, 100);
  }

  function reset() {
    setBoard(EXAMPLE_BOARD.map(r => [...r]));
    setSolved(null);
  }

  function clearBoard() {
    setBoard(Array.from({ length: 9 }, () => Array(9).fill(0)));
    setSolved(null);
  }

  const displayBoard = solved?.board ?? board;

  return (
    <div style={styles.page}>
      <div style={styles.header}>
        <h2 style={styles.h2}>Water Zone Assigner</h2>
        <p style={styles.sub}>Assigns water pressure zones (1–9) to farm blocks using Sudoku logic — no row/column/block exceeds capacity</p>
      </div>

      <div style={styles.main}>
        {/* Info */}
        <div style={styles.sidebar}>
          <div style={styles.card}>
            <div style={styles.sectionLabel}>HOW IT WORKS</div>
            <p style={styles.infoText}>The farm is divided into a 9×9 grid of pressure zones. Each zone gets a pressure level 1-9. No row, column, or 3×3 block can have the same pressure — just like Sudoku!</p>
          </div>

          <div style={styles.card}>
            <div style={styles.sectionLabel}>PRESSURE LEGEND</div>
            <div style={styles.legendGrid}>
              {PRESSURE_COLORS.slice(1).map((color, i) => (
                <div key={i} style={styles.legendItem}>
                  <span style={{ ...styles.legendDot, background: color }} />
                  <span style={{ fontSize: 11 }}>{i+1} — {PRESSURE_LABEL[i+1]}</span>
                </div>
              ))}
            </div>
          </div>

          <button onClick={solve} disabled={solving} style={styles.solveBtn}>
            {solving ? '⏳ Solving…' : '💧 Solve Zones'}
          </button>
          <button onClick={reset} style={styles.secondBtn}>🔄 Reset to Example</button>
          <button onClick={clearBoard} style={{ ...styles.secondBtn, marginTop: 4 }}>🗑️ Clear Board</button>

          {solved && (
            <div style={{ ...styles.card, borderColor: solved.solved ? '#4ade8033' : '#f8717133' }}>
              <span style={{ fontSize: 18 }}>{solved.solved ? '✅' : '❌'}</span>
              <span style={{ color: solved.solved ? '#4ade80' : '#f87171', fontWeight: 700, marginLeft: 8 }}>
                {solved.solved ? 'All zones assigned!' : 'No solution exists'}
              </span>
            </div>
          )}
        </div>

        {/* Sudoku board */}
        <div>
          <div style={styles.boardLabel}>Farm Pressure Zone Board — edit 0s to customize</div>
          <div style={styles.boardWrap}>
            <div style={styles.sudokuGrid}>
              {displayBoard.map((row, r) =>
                row.map((val, c) => {
                  const isOriginal = original[r][c] !== 0;
                  const isHighlighted = solved && !isOriginal && val !== 0;
                  const borderR = (r + 1) % 3 === 0 && r < 8 ? '2px solid #2a4a2a' : '1px solid #1e341e';
                  const borderC = (c + 1) % 3 === 0 && c < 8 ? '2px solid #2a4a2a' : '1px solid #1e341e';
                  return (
                    <div
                      key={`${r}-${c}`}
                      style={{
                        width: 52, height: 52,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        borderRight: borderC, borderBottom: borderR,
                        borderLeft: c === 0 ? '1px solid #1e341e' : 'none',
                        borderTop:  r === 0 ? '1px solid #1e341e' : 'none',
                        background: val ? PRESSURE_COLORS[val] : '#0e1e0e',
                        position: 'relative',
                        transition: 'background 0.3s',
                      }}
                    >
                      {isOriginal ? (
                        <span style={{ color: '#e8f5e8', fontWeight: 700, fontSize: 17 }}>{val || ''}</span>
                      ) : (
                        <input
                          value={val === 0 ? '' : val}
                          onChange={e => handleCell(r, c, e.target.value)}
                          maxLength={1}
                          style={{
                            width: '100%', height: '100%', border: 'none',
                            background: 'transparent', textAlign: 'center',
                            color: isHighlighted ? '#e8f5e8' : '#9dc49d',
                            fontWeight: isHighlighted ? 700 : 400,
                            fontSize: 16, outline: 'none', cursor: 'text',
                            fontFamily: "'Inter', sans-serif",
                          }}
                        />
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
          <p style={styles.boardHint}>
            🟩 Dark = low pressure &nbsp;|&nbsp; 🟩 Bright = high pressure &nbsp;|&nbsp;
            Bold = preset zones &nbsp;|&nbsp; Edit blank cells to set custom zones
          </p>
        </div>
      </div>
    </div>
  );
}

const styles = {
  page: { padding: 24, maxWidth: 1100, margin: '0 auto' },
  header: { marginBottom: 24 },
  h2: { fontFamily: "'Space Grotesk',sans-serif", fontSize: 26, fontWeight: 700, color: '#e8f5e8', marginBottom: 4 },
  sub: { color: '#5a805a', fontSize: 14, maxWidth: 620 },
  main: { display: 'flex', gap: 28, flexWrap: 'wrap', alignItems: 'flex-start' },
  sidebar: { width: 230, flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 12 },
  card: { background: '#111d11', border: '1px solid #1e341e', borderRadius: 10, padding: 14 },
  sectionLabel: { fontSize: 11, fontWeight: 600, color: '#3a603a', letterSpacing: 1, marginBottom: 8 },
  infoText: { color: '#9dc49d', fontSize: 12, lineHeight: 1.6 },
  legendGrid: { display: 'flex', flexDirection: 'column', gap: 4 },
  legendItem: { display: 'flex', alignItems: 'center', gap: 8, color: '#9dc49d' },
  legendDot: { width: 14, height: 14, borderRadius: 3, flexShrink: 0 },
  solveBtn: { padding: '11px 0', background: '#0c2e4a', border: '1px solid #38bdf8', borderRadius: 10, color: '#38bdf8', fontSize: 14, fontWeight: 700, cursor: 'pointer' },
  secondBtn: { padding: '9px 0', background: '#1a3a1a', border: '1px solid #2a4a2a', borderRadius: 10, color: '#9dc49d', fontSize: 13, cursor: 'pointer' },
  boardLabel: { fontSize: 13, color: '#9dc49d', fontWeight: 600, marginBottom: 12 },
  boardWrap: { background: '#111d11', border: '2px solid #2a4a2a', borderRadius: 12, display: 'inline-block', padding: 4 },
  sudokuGrid: { display: 'grid', gridTemplateColumns: 'repeat(9, 52px)', gridTemplateRows: 'repeat(9, 52px)' },
  boardHint: { marginTop: 12, color: '#3a603a', fontSize: 11 },
};
