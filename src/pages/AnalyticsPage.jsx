import React, { useMemo } from 'react';
import {
  BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip,
  CartesianGrid, ResponsiveContainer, PieChart, Pie, Cell, Legend,
} from 'recharts';
import { CELL, astar, ucs, greedy, bfs, dfs } from '../algorithms';

const ALGO_COLORS = {
  'A*':     '#4ade80',
  'UCS':    '#38bdf8',
  'Greedy': '#fbbf24',
  'BFS':    '#a78bfa',
  'DFS':    '#f87171',
};

const CROP_WATER = { Wheat: 30, Rice: 70, Corn: 50, Cotton: 45, Vegetables: 55 };

export default function AnalyticsPage({ grid }) {
  const source = useMemo(() => {
    for (let r = 0; r < grid.length; r++)
      for (let c = 0; c < grid[0].length; c++)
        if (grid[r][c] === CELL.SOURCE) return { row: r, col: c };
    return null;
  }, [grid]);

  const fields = useMemo(() => {
    const f = [];
    for (let r = 0; r < grid.length; r++)
      for (let c = 0; c < grid[0].length; c++)
        if (grid[r][c] === CELL.FIELD) f.push({ row: r, col: c });
    return f;
  }, [grid]);

  // Algorithm comparison on first field
  const algoData = useMemo(() => {
    if (!source || fields.length === 0) return [];
    const target = fields[0];
    return [
      { name: 'A*',     ...runAlgo(astar,   grid, source, target) },
      { name: 'UCS',    ...runAlgo(ucs,     grid, source, target) },
      { name: 'Greedy', ...runAlgo(greedy,  grid, source, target) },
      { name: 'BFS',    ...runAlgo(bfs,     grid, source, target) },
      { name: 'DFS',    ...runAlgo(dfs,     grid, source, target) },
    ];
  }, [source, fields, grid]);

  // Water usage per crop (simulated)
  const cropData = Object.entries(CROP_WATER).map(([crop, usage]) => ({
    name: crop, traditional: usage, smart: Math.round(usage * 0.6),
  }));

  // Water saved over days (simulated trend)
  const trendData = Array.from({ length: 7 }, (_, i) => ({
    day: ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'][i],
    saved: Math.round(20 + i * 4 + Math.random() * 6),
    usage: Math.round(60 - i * 3 + Math.random() * 5),
  }));

  // Pie: field distribution
  const totalCells   = grid.flat().length;
  const fieldCells   = fields.length;
  const sourceCells  = source ? 1 : 0;
  const obstacleCells = grid.flat().filter(c => c === CELL.OBSTACLE).length;
  const emptyCells   = totalCells - fieldCells - sourceCells - obstacleCells;

  const pieData = [
    { name: 'Fields',    value: fieldCells,    color: '#4ade80' },
    { name: 'Empty',     value: emptyCells,    color: '#1a3a1a' },
    { name: 'Obstacles', value: obstacleCells, color: '#78716c' },
    { name: 'Source',    value: sourceCells,   color: '#38bdf8' },
  ].filter(d => d.value > 0);

  const waterSaved = Math.round(fieldCells * 12);
  const efficiency  = fieldCells > 0 ? Math.min(98, 60 + fieldCells * 2) : 0;

  return (
    <div style={styles.page}>
      <div style={styles.header}>
        <h2 style={styles.h2}>Analytics Dashboard</h2>
        <p style={styles.sub}>Performance metrics, algorithm comparison, and water savings overview</p>
      </div>

      {/* KPI cards */}
      <div style={styles.kpiRow}>
        <KpiCard icon="💧" label="Water Saved" value={`${waterSaved}L`} sub="vs traditional method" color="#38bdf8" />
        <KpiCard icon="🌾" label="Fields Active" value={fieldCells} sub={`of ${totalCells} grid cells`} color="#4ade80" />
        <KpiCard icon="⚡" label="AI Efficiency" value={`${efficiency}%`} sub="route optimisation" color="#fbbf24" />
        <KpiCard icon="🔧" label="Algorithms" value="5" sub="A*, UCS, Greedy, BFS, DFS" color="#a78bfa" />
      </div>

      <div style={styles.chartsGrid}>
        {/* Algorithm Comparison */}
        <div style={styles.chartCard}>
          <div style={styles.chartTitle}>Algorithm Nodes Explored</div>
          <div style={styles.chartSub}>Lower = more efficient search</div>
          {algoData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={algoData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e341e" />
                <XAxis dataKey="name" tick={{ fill: '#9dc49d', fontSize: 12 }} />
                <YAxis tick={{ fill: '#9dc49d', fontSize: 11 }} />
                <Tooltip contentStyle={{ background: '#111d11', border: '1px solid #2a4a2a', color: '#e8f5e8' }} />
                <Bar dataKey="nodesExplored" name="Nodes Explored" radius={[4,4,0,0]}>
                  {algoData.map((d, i) => <Cell key={i} fill={ALGO_COLORS[d.name]} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : <NoData />}
        </div>

        {/* Path Length */}
        <div style={styles.chartCard}>
          <div style={styles.chartTitle}>Algorithm Path Length</div>
          <div style={styles.chartSub}>Cells in found path (to first field)</div>
          {algoData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={algoData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e341e" />
                <XAxis dataKey="name" tick={{ fill: '#9dc49d', fontSize: 12 }} />
                <YAxis tick={{ fill: '#9dc49d', fontSize: 11 }} />
                <Tooltip contentStyle={{ background: '#111d11', border: '1px solid #2a4a2a', color: '#e8f5e8' }} />
                <Bar dataKey="pathLength" name="Path Length" radius={[4,4,0,0]}>
                  {algoData.map((d, i) => <Cell key={i} fill={ALGO_COLORS[d.name]} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : <NoData />}
        </div>

        {/* Water Usage Comparison */}
        <div style={styles.chartCard}>
          <div style={styles.chartTitle}>Smart vs Traditional Water Use (L/field)</div>
          <div style={styles.chartSub}>Smart irrigation saves ~40% water per crop</div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={cropData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e341e" />
              <XAxis dataKey="name" tick={{ fill: '#9dc49d', fontSize: 12 }} />
              <YAxis tick={{ fill: '#9dc49d', fontSize: 11 }} />
              <Tooltip contentStyle={{ background: '#111d11', border: '1px solid #2a4a2a', color: '#e8f5e8' }} />
              <Legend wrapperStyle={{ color: '#9dc49d', fontSize: 12 }} />
              <Bar dataKey="traditional" name="Traditional" fill="#f87171" radius={[4,4,0,0]} />
              <Bar dataKey="smart"       name="Smart AI"    fill="#4ade80" radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Weekly trend */}
        <div style={styles.chartCard}>
          <div style={styles.chartTitle}>Weekly Water Savings Trend (L)</div>
          <div style={styles.chartSub}>Cumulative savings improve as AI learns the field</div>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={trendData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e341e" />
              <XAxis dataKey="day" tick={{ fill: '#9dc49d', fontSize: 12 }} />
              <YAxis tick={{ fill: '#9dc49d', fontSize: 11 }} />
              <Tooltip contentStyle={{ background: '#111d11', border: '1px solid #2a4a2a', color: '#e8f5e8' }} />
              <Legend wrapperStyle={{ color: '#9dc49d', fontSize: 12 }} />
              <Line type="monotone" dataKey="saved" name="Water Saved" stroke="#4ade80" strokeWidth={2} dot={{ fill: '#4ade80' }} />
              <Line type="monotone" dataKey="usage" name="Total Usage" stroke="#38bdf8" strokeWidth={2} dot={{ fill: '#38bdf8' }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Farm layout pie */}
        <div style={styles.chartCard}>
          <div style={styles.chartTitle}>Farm Grid Distribution</div>
          <div style={styles.chartSub}>Cell type breakdown from your layout</div>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label={({ name, percent }) => `${name} ${(percent*100).toFixed(0)}%`} labelLine={false}>
                {pieData.map((d, i) => <Cell key={i} fill={d.color} />)}
              </Pie>
              <Tooltip contentStyle={{ background: '#111d11', border: '1px solid #2a4a2a', color: '#e8f5e8' }} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Algorithm table */}
        <div style={styles.chartCard}>
          <div style={styles.chartTitle}>Algorithm Summary Table</div>
          <div style={styles.chartSub}>Comparison of search strategy characteristics</div>
          <table style={styles.table}>
            <thead>
              <tr>
                {['Algorithm','Type','Optimal?','Complete?','Best Use'].map(h => (
                  <th key={h} style={styles.th}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[
                ['A*',        'Informed',   '✓','✓','Pipe routing'],
                ['UCS',       'Uninformed', '✓','✓','Cost scheduling'],
                ['Greedy',    'Informed',   '✗','✗','Quick approx'],
                ['BFS',       'Uninformed', '✓','✓','Reachability'],
                ['DFS',       'Uninformed', '✗','✓','Full path exploration'],
                ['Backtrack', 'CSP',        '✓','✓','Slot assignment'],
              ].map(([name, type, opt, comp, use], i) => (
                <tr key={i}>
                  <td style={{ ...styles.td, color: ALGO_COLORS[name] ?? '#9dc49d', fontWeight: 700 }}>{name}</td>
                  <td style={styles.td}>{type}</td>
                  <td style={{ ...styles.td, color: opt === '✓' ? '#4ade80' : '#f87171' }}>{opt}</td>
                  <td style={{ ...styles.td, color: comp === '✓' ? '#4ade80' : '#f87171' }}>{comp}</td>
                  <td style={styles.td}>{use}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function runAlgo(fn, grid, source, target) {
  const t0 = performance.now();
  const r  = fn(grid, source, target);
  return { nodesExplored: r.visited.length, pathLength: r.path.length, time: +(performance.now() - t0).toFixed(2) };
}

function KpiCard({ icon, label, value, sub, color }) {
  return (
    <div style={{ ...styles.kpiCard, borderColor: color + '33' }}>
      <div style={{ fontSize: 28 }}>{icon}</div>
      <div style={{ color, fontSize: 28, fontWeight: 700, fontFamily: "'Space Grotesk',sans-serif", lineHeight: 1 }}>{value}</div>
      <div style={{ color: '#e8f5e8', fontSize: 13, fontWeight: 600 }}>{label}</div>
      <div style={{ color: '#5a805a', fontSize: 11 }}>{sub}</div>
    </div>
  );
}

function NoData() {
  return <div style={{ color: '#3a603a', textAlign: 'center', padding: 40, fontSize: 13 }}>Set up Farm Layout first to see algorithm data</div>;
}

const styles = {
  page: { padding: 24, maxWidth: 1300, margin: '0 auto' },
  header: { marginBottom: 24 },
  h2: { fontFamily: "'Space Grotesk',sans-serif", fontSize: 26, fontWeight: 700, color: '#e8f5e8', marginBottom: 4 },
  sub: { color: '#5a805a', fontSize: 14 },
  kpiRow: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 14, marginBottom: 24 },
  kpiCard: { background: '#111d11', border: '1px solid', borderRadius: 14, padding: '18px 20px', display: 'flex', flexDirection: 'column', gap: 4 },
  chartsGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(380px, 1fr))', gap: 18 },
  chartCard: { background: '#111d11', border: '1px solid #1e341e', borderRadius: 14, padding: '18px 20px' },
  chartTitle: { fontFamily: "'Space Grotesk',sans-serif", fontWeight: 600, color: '#e8f5e8', fontSize: 14, marginBottom: 2 },
  chartSub: { color: '#5a805a', fontSize: 11, marginBottom: 12 },
  table: { width: '100%', borderCollapse: 'collapse', fontSize: 12 },
  th: { padding: '8px 10px', background: '#0e1e0e', color: '#9dc49d', fontWeight: 600, textAlign: 'left', border: '1px solid #1e341e' },
  td: { padding: '8px 10px', color: '#9dc49d', border: '1px solid #1a2e1a' },
};
