import React, { useState } from 'react';
import Navbar from './components/Navbar';
import LayoutPage, { makeGrid, addDefaultLayout } from './pages/LayoutPage';
import PipelinePage from './pages/PipelinePage';
import SchedulerPage from './pages/SchedulerPage';
import ZonesPage from './pages/ZonesPage';
import AnalyticsPage from './pages/AnalyticsPage';

export default function App() {
  const [tab,  setTab]  = useState('home');
  const [grid, setGrid] = useState(() => addDefaultLayout(makeGrid()));

  const pages = {
    layout:    <LayoutPage    grid={grid}  setGrid={setGrid} />,
    pipeline:  <PipelinePage  grid={grid} />,
    scheduler: <SchedulerPage grid={grid} />,
    zones:     <ZonesPage />,
    analytics: <AnalyticsPage grid={grid} />,
  };

  const algorithms = ['A*','UCS','Greedy','BFS','DFS','Backtracking','Sudoku CSP'];

  const features = [
    { icon: '🗺️', title: 'Farm Layout',    desc: 'Design your field grid with crops, water sources & obstacles' },
    { icon: '🔧', title: 'Pipeline Route', desc: 'Auto-compute optimal water pipe paths using AI algorithms'    },
    { icon: '📅', title: 'Scheduler',      desc: 'Assign irrigation time slots without conflicts'               },
    { icon: '💧', title: 'Water Zones',    desc: 'Group fields into zones for efficient water management'       },
    { icon: '📊', title: 'Analytics',      desc: 'Visualise performance metrics and algorithm comparisons'      },
  ];

  return (
    <div style={{ minHeight: '100vh', background: '#0a120a' }}>
      <Navbar active={tab} setActive={setTab} />

      {tab === 'home' ? (
        <div style={s.page}>

          {/* HERO */}
          <div style={s.hero}>
            <div style={s.glowDot} />
            <span style={s.badge}>🌱 Agriculture · AI Search Algorithms</span>
            <h1 style={s.title}>Smart Farm<br />Irrigation Planner</h1>
            <p style={s.sub}>
              Plans optimal water pipeline routes across farm fields, schedules
              irrigation slots, and avoids resource conflicts — powered by 7
              classical AI search algorithms.
            </p>
            <div style={s.pillRow}>
              {algorithms.map(a => (
                <span key={a} style={s.pill}>{a}</span>
              ))}
            </div>
            <button style={s.cta} onClick={() => setTab('layout')}>
              🗺️ &nbsp;Open Farm Layout &nbsp;→
            </button>
          </div>

          {/* STATS BAR */}
         
          {/* FEATURE CARDS */}
          <div style={s.cards}>
            {features.map(f => (
              <div key={f.title} style={s.card}>
                <span style={s.cardIcon}>{f.icon}</span>
                <div style={s.cardTitle}>{f.title}</div>
                <div style={s.cardDesc}>{f.desc}</div>
              </div>
            ))}
          </div>

        </div>
      ) : (
        <main>{pages[tab]}</main>
      )}
    </div>
  );
}

const s = {
  page: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    padding: '0 20px 60px',
    background: '#0a120a',
  },
  hero: {
    position: 'relative',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    textAlign: 'center',
    padding: '80px 20px 60px',
    maxWidth: 760,
    width: '100%',
    overflow: 'hidden',
  },
  glowDot: {
    position: 'absolute',
    top: 40, left: '50%',
    transform: 'translateX(-50%)',
    width: 480, height: 480,
    borderRadius: '50%',
    background: 'radial-gradient(circle, rgba(74,222,128,0.07) 0%, transparent 70%)',
    pointerEvents: 'none',
  },
  badge: {
    fontSize: 11, fontWeight: 700, letterSpacing: 1.8,
    color: '#4ade80', textTransform: 'uppercase',
    background: '#0f2010', border: '1px solid #1e3d1e',
    padding: '5px 14px', borderRadius: 20,
    marginBottom: 28,
  },
  title: {
    fontFamily: "'Space Grotesk', sans-serif",
    fontSize: 'clamp(36px, 6vw, 60px)',
    fontWeight: 800,
    color: '#e8f5e8',
    lineHeight: 1.1,
    letterSpacing: '-1.5px',
    marginBottom: 20,
  },
  sub: {
    color: '#6b9a6b',
    fontSize: 16,
    lineHeight: 1.75,
    maxWidth: 560,
    marginBottom: 32,
  },
  pillRow: {
    display: 'flex', flexWrap: 'wrap',
    justifyContent: 'center', gap: 8,
    marginBottom: 40,
  },
  pill: {
    padding: '6px 14px',
    background: '#0f2010',
    border: '1px solid #1e3d1e',
    borderRadius: 20,
    color: '#4ade80',
    fontSize: 12, fontWeight: 700,
  },
  cta: {
    padding: '14px 36px',
    background: 'linear-gradient(135deg, #1a4a1a, #0f2a0f)',
    border: '1px solid #2a5a2a',
    borderRadius: 12,
    color: '#4ade80',
    fontSize: 16,
    fontWeight: 700,
    cursor: 'pointer',
    letterSpacing: '0.3px',
    boxShadow: '0 0 24px rgba(74,222,128,0.1)',
  },
  statsBar: {
    display: 'flex',
    justifyContent: 'center',
    flexWrap: 'wrap',
    gap: 0,
    width: '100%',
    maxWidth: 700,
    background: '#0e1c0e',
    border: '1px solid #1e341e',
    borderRadius: 16,
    marginBottom: 48,
    overflow: 'hidden',
  },
  statItem: {
    flex: '1 1 120px',
    display: 'flex', flexDirection: 'column', alignItems: 'center',
    padding: '24px 16px',
    borderRight: '1px solid #1e341e',
  },
  statVal: {
    fontFamily: "'Space Grotesk', sans-serif",
    fontSize: 30, fontWeight: 800,
    color: '#4ade80', lineHeight: 1,
    marginBottom: 6,
  },
  statLbl: {
    fontSize: 11, fontWeight: 600,
    color: '#4a6a4a', letterSpacing: 1,
    textTransform: 'uppercase',
  },
  cards: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
    gap: 16,
    width: '100%',
    maxWidth: 900,
  },
  card: {
    background: '#0e1c0e',
    border: '1px solid #1e341e',
    borderRadius: 14,
    padding: '24px 20px',
    display: 'flex', flexDirection: 'column', alignItems: 'center',
    textAlign: 'center',
    gap: 10,
  },
  cardIcon: { fontSize: 28 },
  cardTitle: {
    fontFamily: "'Space Grotesk', sans-serif",
    fontWeight: 700, fontSize: 14,
    color: '#c8e8c8',
  },
  cardDesc: {
    fontSize: 12, color: '#4a6a4a',
    lineHeight: 1.6,
  },
};