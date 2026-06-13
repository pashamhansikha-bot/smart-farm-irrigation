import React from 'react';

const tabs = [
  { id: 'home',      label: '🏠 Home',            short: 'Home'     },
  { id: 'layout',    label: '🗺️ Farm Layout',    short: 'Layout'   },
  { id: 'pipeline',  label: '🔧 Pipeline Route',  short: 'Pipeline' },
  { id: 'scheduler', label: '📅 Scheduler',        short: 'Schedule' },
  { id: 'zones',     label: '💧 Water Zones',      short: 'Zones'    },
  { id: 'analytics', label: '📊 Analytics',        short: 'Analytics'},
];

export default function Navbar({ active, setActive }) {
  return (
    <nav style={styles.nav}>
      <div style={styles.brand}>
        <span style={styles.logo}>🌱</span>
        <span style={styles.title}>SmartFarm<span style={styles.titleAccent}>AI</span></span>
      </div>
      <div style={styles.tabs}>
        {tabs.map(t => (
          <button
            key={t.id}
            onClick={() => setActive(t.id)}
            style={{ ...styles.tab, ...(active === t.id ? styles.tabActive : {}) }}
          >
            <span style={styles.tabFull}>{t.label}</span>
            <span style={styles.tabShort}>{t.short}</span>
          </button>
        ))}
      </div>
    </nav>
  );
}

const styles = {
  nav: {
    display: 'flex', alignItems: 'center', gap: 24,
    padding: '0 24px', height: 60,
    background: '#111d11',
    borderBottom: '1px solid #1e341e',
    position: 'sticky', top: 0, zIndex: 100,
    flexWrap: 'wrap',
  },
  brand: { display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 },
  logo: { fontSize: 22 },
  title: {
    fontFamily: "'Space Grotesk', sans-serif",
    fontWeight: 700, fontSize: 18, color: '#e8f5e8',
    letterSpacing: '-0.5px',
  },
  titleAccent: { color: '#4ade80' },
  tabs: { display: 'flex', gap: 4, overflowX: 'auto', flexWrap: 'wrap' },
  tab: {
    padding: '6px 14px', borderRadius: 8, border: 'none',
    background: 'transparent', color: '#5a805a',
    fontWeight: 500, fontSize: 13, transition: 'all 0.2s',
    cursor: 'pointer',
    whiteSpace: 'nowrap',
  },
  tabActive: {
    background: '#1a3a1a', color: '#4ade80',
    boxShadow: 'inset 0 0 0 1px #2a4a2a',
  },
  tabFull: {},
  tabShort: { display: 'none' },
};