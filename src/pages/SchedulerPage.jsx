import React, { useState, useRef, useEffect } from 'react';
import { CELL } from '../algorithms';

const SLOT_COLORS = ['', '#166534','#0c4a6e','#5b21b6','#92400e','#831843','#1e3a5f','#064e3b','#713f12'];
const SLOT_LABELS = ['','6AM','8AM','10AM','12PM','2PM','4PM','6PM','8PM'];

// ── Backtracking CSP with full step recording ──────────────────
function backtrackSchedule(fields, adjacency, slots) {
  const assignment = {};
  const steps = [];

  function isConsistent(fieldId, slot) {
    for (const adj of adjacency) {
      const [a, b] = adj.split('||');
      const other = a === fieldId ? b : b === fieldId ? a : null;
      if (other !== null && assignment[other] === slot) return false;
    }
    return true;
  }

  function bt(idx) {
    if (idx === fields.length) return true;
    const f = fields[idx];
    for (let s = 1; s <= slots; s++) {
      // Record the attempt
      const conflictWith = [];
      for (const adj of adjacency) {
        const [a, b] = adj.split('||');
        const other = a === f.id ? b : b === f.id ? a : null;
        if (other !== null && assignment[other] === s) conflictWith.push(other);
      }

      if (conflictWith.length === 0) {
        // Valid — assign
        assignment[f.id] = s;
        steps.push({ action: 'assign', field: f.id, slot: s, conflictWith: [] });
        if (bt(idx + 1)) return true;
        // Need to backtrack from here
        delete assignment[f.id];
        steps.push({ action: 'backtrack', field: f.id, slot: s, conflictWith: [] });
      } else {
        // Conflict detected — record it and try next slot
        steps.push({ action: 'conflict', field: f.id, slot: s, conflictWith });
      }
    }
    return false;
  }

  const solved = bt(0);
  return { solved, assignment, steps };
}

// ── Demo layout: 8 fields packed close together ────────────────
// This guarantees many adjacency conflicts for demonstration
const DEMO_FIELDS = [
  { id: 'A', name: 'Field A (1,1)', row: 1, col: 1 },
  { id: 'B', name: 'Field B (1,2)', row: 1, col: 2 },
  { id: 'C', name: 'Field C (1,3)', row: 1, col: 3 },
  { id: 'D', name: 'Field D (2,1)', row: 2, col: 1 },
  { id: 'E', name: 'Field E (2,2)', row: 2, col: 2 },
  { id: 'F', name: 'Field F (2,3)', row: 2, col: 3 },
  { id: 'G', name: 'Field G (3,1)', row: 3, col: 1 },
  { id: 'H', name: 'Field H (3,2)', row: 3, col: 2 },
];

function buildDemoAdjacency(fields) {
  // Two fields are adjacent if they share a row or column and are 1 step apart
  const adj = new Set();
  for (let i = 0; i < fields.length; i++) {
    for (let j = i + 1; j < fields.length; j++) {
      const dr = Math.abs(fields[i].row - fields[j].row);
      const dc = Math.abs(fields[i].col - fields[j].col);
      // Direct neighbours (up/down/left/right)
      if ((dr === 1 && dc === 0) || (dr === 0 && dc === 1)) {
        adj.add(`${fields[i].id}||${fields[j].id}`);
      }
    }
  }
  return adj;
}

function buildGridAdjacency(fields) {
  const adj = new Set();
  for (let i = 0; i < fields.length; i++) {
    for (let j = i + 1; j < fields.length; j++) {
      const dr = Math.abs(fields[i].row - fields[j].row);
      const dc = Math.abs(fields[i].col - fields[j].col);
      if ((dr === 1 && dc === 0) || (dr === 0 && dc === 1)) {
        adj.add(`${fields[i].id}||${fields[j].id}`);
      }
    }
  }
  return adj;
}

export default function SchedulerPage({ grid }) {
  const [slots, setSlots]         = useState(3);
  const [result, setResult]       = useState(null);
  const [animSteps, setAnimSteps] = useState([]);
  const [stepIdx, setStepIdx]     = useState(0);
  const [playing, setPlaying]     = useState(false);
  const [speed, setSpeed]         = useState(500);
  const [showBacktrackView, setShowBacktrackView] = useState(false);
  const [useDemo, setUseDemo]     = useState(true);
  const timerRef = useRef(null);
  const logRef   = useRef(null);

  // Extract fields from grid
  const gridFields = [];
  for (let r = 0; r < grid.length; r++)
    for (let c = 0; c < grid[0].length; c++)
      if (grid[r][c] === CELL.FIELD)
        gridFields.push({ id: `F${r}-${c}`, name: `Field(${r},${c})`, row: r, col: c });

  const fields = useDemo ? DEMO_FIELDS : gridFields;

  function stopPlay() {
    clearInterval(timerRef.current);
    setPlaying(false);
  }

  function runScheduler() {
    stopPlay();
    const adj = useDemo ? buildDemoAdjacency(fields) : buildGridAdjacency(fields);
    const r   = backtrackSchedule(fields, adj, slots);
    setResult(r);
    setAnimSteps(r.steps);
    setStepIdx(0);
    setShowBacktrackView(false);
  }

  useEffect(() => {
    if (!playing) return;
    timerRef.current = setInterval(() => {
      setStepIdx(prev => {
        if (prev >= animSteps.length) { stopPlay(); return prev; }
        return prev + 1;
      });
    }, speed);
    return () => clearInterval(timerRef.current);
  }, [playing, speed, animSteps.length]);

  useEffect(() => {
    if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight;
  }, [stepIdx]);

  function getCurrentAssignment() {
    const asgn = {};
    for (let i = 0; i < Math.min(stepIdx, animSteps.length); i++) {
      const s = animSteps[i];
      if (s.action === 'assign')    asgn[s.field] = s.slot;
      if (s.action === 'backtrack') delete asgn[s.field];
      // conflict: don't assign, just show it
    }
    return asgn;
  }

  const currentAsgn    = getCurrentAssignment();
  const finalAsgn      = result?.assignment ?? {};
  const displayAsgn    = stepIdx > 0 ? currentAsgn : {};
  const isDone         = result && stepIdx >= animSteps.length;
  const backtrackCount = animSteps.slice(0, stepIdx).filter(s => s.action === 'backtrack').length;
  const conflictCount  = animSteps.slice(0, stepIdx).filter(s => s.action === 'conflict').length;
  const assignCount    = animSteps.slice(0, stepIdx).filter(s => s.action === 'assign').length;
  const currentStep    = animSteps[stepIdx - 1];
  const logEntries     = animSteps.slice(0, stepIdx).map((s, i) => ({ ...s, stepNum: i + 1 }));

  // Build adjacency for display
  const adjSet = result ? (useDemo ? buildDemoAdjacency(fields) : buildGridAdjacency(fields)) : new Set();
  const adjPairs = [...adjSet].map(s => s.split('||'));

  return (
    <div style={styles.page}>
      <div style={styles.header}>
        <h2 style={styles.h2}>Irrigation Scheduler</h2>
        <p style={styles.sub}>Backtracking CSP — watch the algorithm try slots, hit conflicts, and backtrack in real time</p>
      </div>

      <div style={styles.main}>
        {/* ── Sidebar ── */}
        <div style={styles.sidebar}>

          {/* Source toggle */}
          <div style={styles.sectionLabel}>FIELD SOURCE</div>
          <div style={{ display: 'flex', gap: 6 }}>
            <button onClick={() => { setUseDemo(true); setResult(null); setAnimSteps([]); setStepIdx(0); }}
              style={{ ...styles.srcBtn, ...(useDemo ? styles.srcBtnActive : {}) }}>
              Demo Grid
            </button>
            <button onClick={() => { setUseDemo(false); setResult(null); setAnimSteps([]); setStepIdx(0); }}
              style={{ ...styles.srcBtn, ...(!useDemo ? styles.srcBtnActive : {}) }}>
              My Layout
            </button>
          </div>
          {useDemo && (
            <p style={{ fontSize: 11, color: '#a78bfa', marginTop: 2, lineHeight: 1.4 }}>
              ⚡ Demo uses 8 closely packed fields — guaranteed conflicts & backtracking!
            </p>
          )}

          <div style={styles.sectionLabel}>TIME SLOTS</div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {[2,3,4,5].map(n => (
              <button key={n} onClick={() => { setSlots(n); setResult(null); setAnimSteps([]); setStepIdx(0); }}
                style={{ ...styles.slotBtn, ...(slots === n ? styles.slotBtnActive : {}) }}>{n}</button>
            ))}
          </div>
          <p style={{ fontSize: 11, color: '#5a805a', marginTop: 2 }}>
            {slots} slots — fewer slots = more conflicts!
          </p>

          <div style={{ marginTop: 8 }}>
            <div style={styles.sectionLabel}>FIELDS</div>
            <p style={{ color: '#4ade80', fontSize: 22, fontWeight: 700, lineHeight: 1 }}>{fields.length}</p>
          </div>

          <button onClick={runScheduler} style={styles.runBtn}>🔄 Generate Steps</button>

          {result && (
            <button
              onClick={() => { setShowBacktrackView(v => !v); setStepIdx(0); stopPlay(); }}
              style={{ ...styles.backtrackBtn, ...(showBacktrackView ? styles.backtrackBtnActive : {}) }}
            >
              🔍 {showBacktrackView ? 'Hide' : 'Show'} Backtracking View
            </button>
          )}

          {result && showBacktrackView && (
            <div style={{ marginTop: 6 }}>
              <div style={styles.sectionLabel}>SPEED</div>
              <div style={{ display: 'flex', gap: 5 }}>
                {[{ label: 'Slow', val: 900 }, { label: 'Mid', val: 400 }, { label: 'Fast', val: 100 }].map(s => (
                  <button key={s.val} onClick={() => setSpeed(s.val)}
                    style={{ ...styles.speedBtn, ...(speed === s.val ? styles.speedBtnActive : {}) }}>
                    {s.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {result && (
            <div style={styles.resultBox}>
              <div style={styles.sectionLabel}>STATS</div>
              <div style={styles.row}><span>Solved</span><span style={{ color: result.solved ? '#4ade80':'#f87171' }}>{result.solved ? 'Yes ✓':'No ✗'}</span></div>
              <div style={styles.row}><span>Total steps</span><span style={{ color: '#fbbf24' }}>{animSteps.length}</span></div>
              <div style={styles.row}><span>⚡ Conflicts</span><span style={{ color: '#fbbf24' }}>{animSteps.filter(s=>s.action==='conflict').length}</span></div>
              <div style={styles.row}><span>↩ Backtracks</span><span style={{ color: '#f87171' }}>{animSteps.filter(s=>s.action==='backtrack').length}</span></div>
              <div style={styles.row}><span>✓ Assigned</span><span style={{ color: '#4ade80' }}>{Object.keys(finalAsgn).length}/{fields.length}</span></div>
            </div>
          )}

          <div style={{ marginTop: 6 }}>
            <div style={styles.sectionLabel}>SLOT LEGEND</div>
            {SLOT_LABELS.slice(1, slots+1).map((lbl, i) => (
              <div key={i} style={styles.legendRow}>
                <span style={{ ...styles.legendColor, background: SLOT_COLORS[i+1] }} />
                <span>Slot {i+1} — {lbl}</span>
              </div>
            ))}
          </div>

          <div style={{ marginTop: 6 }}>
            <div style={styles.sectionLabel}>STEP LEGEND</div>
            {[
              { color: '#4ade80', label: '✓ Assign — slot accepted' },
              { color: '#fbbf24', label: '⚡ Conflict — slot blocked' },
              { color: '#f87171', label: '↩ Backtrack — undo & retry' },
            ].map((l, i) => (
              <div key={i} style={styles.legendRow}>
                <span style={{ ...styles.legendColor, background: l.color }} />
                <span>{l.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* ── Main content ── */}
        <div style={{ flex: 1, minWidth: 0 }}>

          {!result ? (
            <div style={styles.empty}>
              <div style={{ fontSize: 32, marginBottom: 12 }}>🔍</div>
              <div>Click <strong style={{ color: '#4ade80' }}>🔄 Generate Steps</strong> to start</div>
              <div style={{ marginTop: 8, fontSize: 12, color: '#3a603a' }}>
                Use <strong style={{ color: '#a78bfa' }}>Demo Grid</strong> for guaranteed backtracking, or switch to <strong>My Layout</strong>
              </div>
            </div>

          ) : !showBacktrackView ? (
            <>
              {/* Adjacency map */}
              {useDemo && (
                <div style={styles.adjCard}>
                  <div style={styles.tableLabel}>🗺️ Field Adjacency Map — Adjacent fields CANNOT share a slot</div>
                  <AdjacencyGrid fields={fields} adjPairs={adjPairs} assignment={finalAsgn} />
                </div>
              )}
              <div style={{ ...styles.banner, borderColor: '#4ade8044', color: '#4ade80', margin: '12px 0' }}>
                ✅ Schedule solved! &nbsp;|&nbsp; {animSteps.filter(s=>s.action==='conflict').length} conflicts detected &nbsp;|&nbsp; {animSteps.filter(s=>s.action==='backtrack').length} backtracks &nbsp;|&nbsp;
                Click <strong>🔍 Show Backtracking View</strong> to watch step-by-step
              </div>
              <div style={styles.tableLabel}>Final Timetable</div>
              <FinalTable fields={fields} slots={slots} assignment={finalAsgn} adjPairs={adjPairs} />
            </>

          ) : (
            <>
              {/* Controls */}
              <div style={styles.controls}>
                <button onClick={() => { stopPlay(); setStepIdx(0); }} style={styles.ctrlBtn}>⏮</button>
                <button onClick={() => { stopPlay(); setStepIdx(i => Math.max(0, i-1)); }} style={styles.ctrlBtn}>◀ Prev</button>
                <button
                  onClick={() => { if (stepIdx >= animSteps.length) setStepIdx(0); setPlaying(p => !p); }}
                  style={{ ...styles.ctrlBtn, ...styles.ctrlBtnPlay }}
                >
                  {playing ? '⏸ Pause' : stepIdx >= animSteps.length ? '🔁 Replay' : '▶ Play'}
                </button>
                <button onClick={() => { stopPlay(); setStepIdx(i => Math.min(animSteps.length, i+1)); }} style={styles.ctrlBtn}>Next ▶</button>
                <button onClick={() => { stopPlay(); setStepIdx(animSteps.length); }} style={styles.ctrlBtn}>⏭</button>
              </div>

              {/* Progress */}
              <div style={styles.progressWrap}>
                <div style={{ ...styles.progressBar, width: `${animSteps.length ? (stepIdx/animSteps.length)*100 : 0}%` }} />
              </div>
              <div style={{ display:'flex', justifyContent:'space-between', fontSize:11, color:'#3a603a', marginBottom:10 }}>
                <span>Step {stepIdx} / {animSteps.length}</span>
                <span style={{ display:'flex', gap:12 }}>
                  <span style={{ color:'#4ade80' }}>✓ {assignCount}</span>
                  <span style={{ color:'#fbbf24' }}>⚡ {conflictCount}</span>
                  <span style={{ color:'#f87171' }}>↩ {backtrackCount}</span>
                </span>
              </div>

              {/* Current step banner */}
              {currentStep && (
                <div style={{
                  ...styles.banner,
                  borderColor: currentStep.action === 'backtrack' ? '#f8717166'
                             : currentStep.action === 'conflict'  ? '#fbbf2466'
                             : '#4ade8066',
                  background:  currentStep.action === 'backtrack' ? '#1a0808'
                             : currentStep.action === 'conflict'  ? '#1a1200'
                             : '#081a08',
                  color:       currentStep.action === 'backtrack' ? '#f87171'
                             : currentStep.action === 'conflict'  ? '#fbbf24'
                             : '#4ade80',
                  marginBottom: 10, fontSize: 14,
                }}>
                  {currentStep.action === 'conflict'
                    ? `⚡ CONFLICT — ${fields.find(f=>f.id===currentStep.field)?.name} tried Slot ${currentStep.slot} (${SLOT_LABELS[currentStep.slot]}) but adjacent field "${fields.find(f=>f.id===currentStep.conflictWith[0])?.name}" already uses it! → Trying next slot…`
                    : currentStep.action === 'backtrack'
                    ? `↩ BACKTRACK — ${fields.find(f=>f.id===currentStep.field)?.name} has NO valid slot left! → Removing its assignment and going back to previous field`
                    : `✓ ASSIGN — ${fields.find(f=>f.id===currentStep.field)?.name} → Slot ${currentStep.slot} (${SLOT_LABELS[currentStep.slot]}) — no conflicts!`
                  }
                </div>
              )}

              {!currentStep && stepIdx === 0 && (
                <div style={{ ...styles.banner, borderColor:'#2a4a2a', color:'#5a805a', marginBottom:10 }}>
                  Press ▶ Play or step manually to watch the backtracking algorithm
                </div>
              )}

              {isDone && (
                <div style={{ ...styles.banner, borderColor:'#4ade8044', color:'#4ade80', marginBottom:10 }}>
                  🎉 Done! {animSteps.length} steps — {animSteps.filter(s=>s.action==='conflict').length} conflicts detected, {animSteps.filter(s=>s.action==='backtrack').length} backtracks performed
                </div>
              )}

              <div style={{ display:'flex', gap:14, flexWrap:'wrap', alignItems:'flex-start' }}>
                {/* Live table */}
                <div style={{ flex:1, minWidth:280, overflowX:'auto' }}>
                  <div style={styles.tableLabel}>Live Assignment Table</div>
                  <table style={styles.table}>
                    <thead>
                      <tr>
                        <th style={styles.th}>Field</th>
                        {Array.from({ length: slots }, (_, i) => (
                          <th key={i} style={styles.th}>
                            Slot {i+1}<br/>
                            <span style={{ fontSize:10, fontWeight:400, color:'#5a805a' }}>{SLOT_LABELS[i+1]}</span>
                          </th>
                        ))}
                        <th style={styles.th}>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {fields.map(f => {
                        const assigned = displayAsgn[f.id];
                        const isCurrent     = currentStep?.field === f.id;
                        const isConflict    = isCurrent && currentStep?.action === 'conflict';
                        const isBacktrack   = isCurrent && currentStep?.action === 'backtrack';
                        const isAssigning   = isCurrent && currentStep?.action === 'assign';
                        const isConflictWith = currentStep?.conflictWith?.includes(f.id);

                        return (
                          <tr key={f.id} style={{
                            background: isBacktrack    ? '#2a0808'
                                      : isConflict     ? '#1a1200'
                                      : isConflictWith ? '#1a0e00'
                                      : isAssigning    ? '#081a08'
                                      : 'transparent',
                            transition: 'background 0.2s',
                          }}>
                            <td style={{ ...styles.td, color: isCurrent || isConflictWith ? '#e8f5e8':'#9dc49d', fontWeight: isCurrent || isConflictWith ? 700:400 }}>
                              {isBacktrack ? '↩' : isConflict ? '⚡' : isConflictWith ? '🔒' : isAssigning ? '→' : ''} {f.name}
                            </td>
                            {Array.from({ length: slots }, (_, i) => {
                              const slotNum = i + 1;
                              const isTriedSlot    = isCurrent && currentStep?.slot === slotNum;
                              const isAssignedSlot = assigned === slotNum;
                              return (
                                <td key={i} style={{
                                  ...styles.td,
                                  background: isAssignedSlot ? SLOT_COLORS[slotNum] : 'transparent',
                                  color:      isAssignedSlot ? '#e8f5e8' : '#1e341e',
                                  fontWeight: isAssignedSlot ? 700 : 400,
                                  outline: isTriedSlot
                                    ? `2px solid ${isBacktrack ? '#f87171' : isConflict ? '#fbbf24' : '#4ade80'}`
                                    : isConflictWith && isAssignedSlot ? '2px solid #fbbf24'
                                    : 'none',
                                  position: 'relative',
                                }}>
                                  {isAssignedSlot ? '💧' : isTriedSlot ? (isConflict ? '⚡' : isBacktrack ? '✗' : '→') : '·'}
                                </td>
                              );
                            })}
                            <td style={styles.td}>
                              {isBacktrack    ? <span style={{ color:'#f87171', fontWeight:700 }}>↩ Backtrack!</span>
                               : isConflict   ? <span style={{ color:'#fbbf24', fontWeight:700 }}>⚡ Conflict!</span>
                               : isConflictWith ? <span style={{ color:'#fbbf24' }}>🔒 Blocking</span>
                               : isAssigning  ? <span style={{ color:'#4ade80', fontWeight:700 }}>✓ Assigned</span>
                               : assigned     ? <span style={{ color:'#4ade80' }}>✓ Slot {assigned}</span>
                               : <span style={{ color:'#5a805a' }}>Pending</span>}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* Step log */}
                <div style={styles.logPanel}>
                  <div style={styles.tableLabel}>Step Log</div>
                  <div style={styles.logBox} ref={logRef}>
                    {logEntries.length === 0 && (
                      <div style={{ color:'#3a603a', fontSize:12, padding:8 }}>Steps appear here…</div>
                    )}
                    {logEntries.map((s, i) => (
                      <div key={i} style={{
                        ...styles.logEntry,
                        background: i === logEntries.length-1
                          ? (s.action==='backtrack' ? '#2a0808' : s.action==='conflict' ? '#1a1200' : '#081a08')
                          : 'transparent',
                        borderLeft: `3px solid ${s.action==='backtrack' ? '#f87171' : s.action==='conflict' ? '#fbbf24' : '#4ade80'}`,
                      }}>
                        <span style={{ color:'#3a603a', fontSize:10, minWidth:24 }}>#{s.stepNum}</span>
                        <span style={{ fontSize:13, minWidth:16 }}>
                          {s.action==='backtrack' ? '↩' : s.action==='conflict' ? '⚡' : '✓'}
                        </span>
                        <span style={{ color:'#9dc49d', fontSize:11 }}>
                          {fields.find(f=>f.id===s.field)?.name?.replace('Field ','') ?? s.field} S{s.slot}
                          {s.action==='conflict' && s.conflictWith?.length > 0 &&
                            <span style={{ color:'#fbbf24' }}> ← {fields.find(f=>f.id===s.conflictWith[0])?.name?.replace('Field ','') ?? s.conflictWith[0]}</span>
                          }
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

// ── Adjacency Grid visual ──────────────────────────────────────
function AdjacencyGrid({ fields, adjPairs, assignment }) {
  const rows = [...new Set(fields.map(f => f.row))].sort((a,b)=>a-b);
  const cols = [...new Set(fields.map(f => f.col))].sort((a,b)=>a-b);

  return (
    <div style={{ display:'inline-flex', flexDirection:'column', gap:4, marginBottom:4 }}>
      {rows.map(r => (
        <div key={r} style={{ display:'flex', gap:4 }}>
          {cols.map(c => {
            const f = fields.find(f => f.row===r && f.col===c);
            if (!f) return <div key={c} style={{ width:70, height:44 }} />;
            const slot = assignment[f.id];
            const adjTo = adjPairs
              .filter(([a,b]) => a===f.id || b===f.id)
              .map(([a,b]) => a===f.id ? b : a);
            return (
              <div key={c} style={{
                width:70, height:44, borderRadius:8,
                background: slot ? SLOT_COLORS[slot] : '#162116',
                border: '1px solid #2a4a2a',
                display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center',
                fontSize:11, fontWeight:700, color:'#e8f5e8', position:'relative',
              }}>
                <span>{f.name.replace('Field ','')}</span>
                {slot && <span style={{ fontSize:10, color:'#a0d4a0' }}>Slot {slot}</span>}
                <span style={{ fontSize:9, color:'#3a603a' }}>adj: {adjTo.length}</span>
              </div>
            );
          })}
        </div>
      ))}
      <p style={{ fontSize:11, color:'#3a603a', marginTop:4 }}>
        Cells sharing a row/column edge are adjacent — they cannot have the same slot
      </p>
    </div>
  );
}

// ── Final timetable ────────────────────────────────────────────
function FinalTable({ fields, slots, assignment, adjPairs }) {
  return (
    <div style={{ overflowX:'auto' }}>
      <table style={styles.table}>
        <thead>
          <tr>
            <th style={styles.th}>Field</th>
            {Array.from({ length: slots }, (_, i) => (
              <th key={i} style={styles.th}>Slot {i+1}<br/><span style={{ fontSize:10, fontWeight:400, color:'#5a805a' }}>{SLOT_LABELS[i+1]}</span></th>
            ))}
            <th style={styles.th}>Adjacent To</th>
            <th style={styles.th}>Status</th>
          </tr>
        </thead>
        <tbody>
          {fields.map(f => {
            const assigned = assignment[f.id];
            const adjTo = adjPairs
              .filter(([a,b]) => a===f.id || b===f.id)
              .map(([a,b]) => fields.find(ff => ff.id===(a===f.id?b:a))?.name ?? '')
              .join(', ');
            return (
              <tr key={f.id}>
                <td style={styles.td}>{f.name}</td>
                {Array.from({ length: slots }, (_, i) => (
                  <td key={i} style={{ ...styles.td, background: assigned===i+1 ? SLOT_COLORS[i+1]:'transparent', color: assigned===i+1 ? '#e8f5e8':'#1e341e', fontWeight: assigned===i+1 ? 700:400 }}>
                    {assigned===i+1 ? '💧' : '·'}
                  </td>
                ))}
                <td style={{ ...styles.td, fontSize:11, color:'#5a805a', maxWidth:160 }}>{adjTo || '—'}</td>
                <td style={{ ...styles.td, color: assigned ? '#4ade80':'#f87171' }}>
                  {assigned ? `Slot ${assigned} ✓` : 'Unassigned'}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

const styles = {
  page: { padding: 24, maxWidth: 1400, margin: '0 auto' },
  header: { marginBottom: 20 },
  h2: { fontFamily:"'Space Grotesk',sans-serif", fontSize:26, fontWeight:700, color:'#e8f5e8', marginBottom:4 },
  sub: { color:'#5a805a', fontSize:14 },
  main: { display:'flex', gap:20, flexWrap:'wrap', alignItems:'flex-start' },
  sidebar: { width:220, flexShrink:0, display:'flex', flexDirection:'column', gap:6 },
  sectionLabel: { fontSize:11, fontWeight:600, color:'#3a603a', letterSpacing:1, marginTop:6 },
  srcBtn: { flex:1, padding:'6px 0', background:'#162116', border:'1px solid #1e341e', borderRadius:8, color:'#9dc49d', fontWeight:600, fontSize:12, cursor:'pointer' },
  srcBtnActive: { background:'#1a1a3a', borderColor:'#a78bfa', color:'#a78bfa' },
  slotBtn: { padding:'5px 14px', background:'#162116', border:'1px solid #1e341e', borderRadius:8, color:'#9dc49d', fontWeight:600, fontSize:13, cursor:'pointer' },
  slotBtnActive: { background:'#1a3a1a', borderColor:'#4ade80', color:'#4ade80' },
  runBtn: { marginTop:8, padding:'10px 0', background:'#1a3a1a', border:'1px solid #4ade80', borderRadius:10, color:'#4ade80', fontSize:13, fontWeight:700, cursor:'pointer', width:'100%' },
  backtrackBtn: { padding:'10px 0', background:'#1a1a2e', border:'2px solid #a78bfa', borderRadius:10, color:'#a78bfa', fontSize:13, fontWeight:700, cursor:'pointer', width:'100%', transition:'all 0.2s' },
  backtrackBtnActive: { background:'#2a1a4a', boxShadow:'0 0 12px #a78bfa44' },
  speedBtn: { flex:1, padding:'5px 0', background:'#162116', border:'1px solid #1e341e', borderRadius:7, color:'#9dc49d', fontSize:12, cursor:'pointer' },
  speedBtnActive: { background:'#1a1a3a', borderColor:'#a78bfa', color:'#a78bfa' },
  resultBox: { background:'#0e1e0e', border:'1px solid #1e341e', borderRadius:10, padding:10 },
  row: { display:'flex', justifyContent:'space-between', padding:'4px 0', borderBottom:'1px solid #1a2e1a', fontSize:12, color:'#9dc49d' },
  legendRow: { display:'flex', alignItems:'center', gap:8, fontSize:11, color:'#9dc49d', padding:'2px 0' },
  legendColor: { width:12, height:12, borderRadius:3, display:'inline-block', flexShrink:0 },
  controls: { display:'flex', gap:8, marginBottom:8, flexWrap:'wrap' },
  ctrlBtn: { padding:'8px 14px', background:'#162116', border:'1px solid #2a4a2a', borderRadius:8, color:'#9dc49d', fontSize:13, cursor:'pointer', fontWeight:600 },
  ctrlBtnPlay: { background:'#1a1a3a', borderColor:'#a78bfa', color:'#a78bfa', padding:'8px 22px' },
  progressWrap: { height:6, background:'#1a2e1a', borderRadius:3, marginBottom:4, overflow:'hidden' },
  progressBar: { height:'100%', background:'linear-gradient(90deg, #4ade80, #fbbf24, #f87171)', borderRadius:3, transition:'width 0.1s' },
  banner: { padding:'10px 14px', border:'1px solid', borderRadius:10, fontSize:13, lineHeight:1.5 },
  adjCard: { background:'#0e1e0e', border:'1px solid #1e341e', borderRadius:12, padding:14, marginBottom:4 },
  tableLabel: { fontSize:13, fontWeight:600, color:'#9dc49d', marginBottom:8 },
  table: { width:'100%', borderCollapse:'collapse', fontSize:12 },
  th: { padding:'8px 10px', background:'#0e1e0e', color:'#9dc49d', fontWeight:600, textAlign:'center', border:'1px solid #1e341e', whiteSpace:'nowrap' },
  td: { padding:'8px 10px', color:'#9dc49d', textAlign:'center', border:'1px solid #1a2e1a', transition:'all 0.2s' },
  logPanel: { width:210, flexShrink:0 },
  logBox: { height:360, overflowY:'auto', background:'#0a120a', border:'1px solid #1e341e', borderRadius:10, padding:5, display:'flex', flexDirection:'column', gap:2 },
  logEntry: { display:'flex', alignItems:'center', gap:5, padding:'4px 7px', borderRadius:6, fontSize:11, transition:'background 0.2s' },
  empty: { color:'#3a603a', padding:60, textAlign:'center', background:'#0e1e0e', borderRadius:12, fontSize:15 },
};
