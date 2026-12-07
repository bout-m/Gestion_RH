import { useState, useRef, useCallback } from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import api from '../api/axios';
import AIAssistant from './AIAssistant';

/* ─── Tokens ─────────────────────────────────────────────────────────────── */
const C = {
  bg:      '#1e3a5fc9',
  sidebar: '#1e3a5fc9',
  border:  '#1e3a5fc9',
  accent:  '#4F8EF7',
  accent2: '#00E5A0',
  text:    '#000000',
  muted:   '#dbe4f0',
};

const SIDEBAR_W = 252;
const RAIL_W   = 56;

/* ─── Global styles ──────────────────────────────────────────────────────── */
const STYLES = `
  @import url('https://fonts.googleapis.com/css2?family=Syne:wght@600;700;800&family=DM+Sans:wght@400;500&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  body {
    background: ${C.bg};
    font-family: 'DM Sans', sans-serif;
    color: ${C.text};
    overflow-x: hidden;
  }

  .lr-shell {
    display: flex;
    min-height: 100vh;
  }

  /* ── Rail (toujours visible, collapsed) ── */
  .lr-rail {
    position: fixed;
    left: 0; top: 0; bottom: 0;
    width: ${RAIL_W}px;
    background: ${C.sidebar};
    border-right: 1px solid ${C.border};
    z-index: 200;
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 18px 0 16px;
    gap: 4px;
  }

  .rail-logo {
    width: 36px; height: 36px;
    border-radius: 10px;
    background: linear-gradient(135deg, ${C.accent}, #2563EB);
    display: flex; align-items: center; justify-content: center;
    font-size: 17px;
    box-shadow: 0 4px 16px rgba(79,142,247,0.35);
    flex-shrink: 0;
    margin-bottom: 12px;
  }

  .rail-icon {
    width: 36px; height: 36px;
    border-radius: 10px;
    display: flex; align-items: center; justify-content: center;
    font-size: 16px;
    color: ${C.muted};
    cursor: pointer;
    transition: background 0.15s, color 0.15s;
    position: relative;
    text-decoration: none;
  }
  .rail-icon:hover, .rail-icon.active {
    background: rgba(79,142,247,0.14);
    color: ${C.accent};
  }
  .rail-icon.active::before {
    content: '';
    position: absolute;
    left: -1px; top: 50%;
    transform: translateY(-50%);
    width: 3px; height: 20px;
    background: ${C.accent};
    border-radius: 0 3px 3px 0;
  }
  /* tooltip */
  .rail-icon[data-tip]::after {
    content: attr(data-tip);
    position: absolute;
    left: calc(100% + 10px); top: 50%;
    transform: translateY(-50%);
    background: #1E2840;
    color: ${C.text};
    font-size: 11px; font-weight: 500;
    padding: 5px 10px;
    border-radius: 7px;
    white-space: nowrap;
    border: 1px solid ${C.border};
    pointer-events: none;
    opacity: 0;
    transition: opacity 0.15s;
    z-index: 400;
  }
  .rail-icon[data-tip]:hover::after { opacity: 1; }

  .rail-spacer { flex: 1; }

  .rail-avatar {
    width: 32px; height: 32px;
    border-radius: 9px;
    background: linear-gradient(135deg, ${C.accent}, ${C.accent2});
    display: flex; align-items: center; justify-content: center;
    font-size: 11px; font-weight: 700; color: white;
    cursor: pointer;
  }

  /* ── Backdrop overlay ── */
  .lr-backdrop {
    position: fixed; inset: 0;
    background: rgba(0,0,0,0.52);
    backdrop-filter: blur(3px);
    -webkit-backdrop-filter: blur(3px);
    z-index: 299;
    opacity: 0;
    pointer-events: none;
    transition: opacity 0.28s ease;
  }
  .lr-backdrop.visible {
    opacity: 1;
    pointer-events: all;
  }

  /* ── Full sidebar panel ── */
  .lr-sidebar {
    position: fixed;
    left: 0; top: 0; bottom: 0;
    width: ${SIDEBAR_W}px;
    background: ${C.sidebar};
    border-right: 1px solid rgba(255,255,255,0.09);
    z-index: 300;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    /* CLOSED state */
    transform: translateX(-${SIDEBAR_W}px);
    transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1),
                box-shadow 0.3s ease;
    box-shadow: none;
  }
  .lr-sidebar.open {
    transform: translateX(0);
    box-shadow: 10px 0 50px rgba(0,0,0,0.5);
  }
  .lr-sidebar::before {
    content: '';
    position: absolute; top: 0; left: 0; right: 0; height: 200px;
    background: radial-gradient(ellipse at top left, rgba(79,142,247,0.1) 0%, transparent 70%);
    pointer-events: none;
  }

  /* ── Sidebar header ── */
  .sb-header {
    padding: 20px 18px 16px;
    border-bottom: 1px solid ${C.border};
    display: flex; align-items: center; gap: 11px;
    flex-shrink: 0;
  }
  .sb-logo-mark {
    width: 38px; height: 38px; border-radius: 11px;
    background: linear-gradient(135deg, ${C.accent}, #2563EB);
    display: flex; align-items: center; justify-content: center;
    font-size: 18px;
    box-shadow: 0 4px 18px rgba(79,142,247,0.35);
    flex-shrink: 0;
  }
  .sb-title {
    font-family: 'Syne', sans-serif;
    font-weight: 800; font-size: 14px;
    color: #E8EDF8;
  }
  .sb-sub {
    font-size: 10px; color: ${C.muted};
    letter-spacing: 0.07em; text-transform: uppercase; margin-top: 2px;
  }
  .sb-close {
    margin-left: auto; width: 28px; height: 28px;
    border-radius: 8px; border: none;
    background: rgba(255,255,255,0.05); color: ${C.muted};
    font-size: 15px; cursor: pointer;
    display: flex; align-items: center; justify-content: center;
    transition: all 0.15s; flex-shrink: 0;
  }
  .sb-close:hover { background: rgba(255,107,107,0.15); color: #FF6B6B; }

  /* ── Nav ── */
  .sb-section-label {
    font-size: 9px; font-weight: 700;
    letter-spacing: 0.13em; text-transform: uppercase;
    color: ${C.muted};
    padding: 14px 20px 5px;
    flex-shrink: 0;
  }
  .sb-nav { padding: 0 10px; display: flex; flex-direction: column; gap: 2px; flex-shrink: 0; }

  .sb-item {
    display: flex; align-items: center; gap: 10px;
    padding: 9px 12px; border-radius: 11px;
    text-decoration: none; color: ${C.muted};
    font-size: 13px; font-weight: 500;
    transition: all 0.16s; position: relative; cursor: pointer;
  }
  .sb-item:hover { background: rgba(255,255,255,0.05); color: ${C.text}; }
  .sb-item.active { background: rgba(79,142,247,0.13); color: ${C.accent}; }
  .sb-item.active::before {
    content: '';
    position: absolute; left: -10px; top: 50%;
    transform: translateY(-50%);
    width: 3px; height: 20px;
    background: ${C.accent}; border-radius: 0 3px 3px 0;
  }
  .sb-item-icon {
    width: 31px; height: 31px; border-radius: 9px;
    display: flex; align-items: center; justify-content: center;
    font-size: 15px; background: rgba(255,255,255,0.04);
    transition: background 0.16s; flex-shrink: 0;
  }
  .sb-item.active .sb-item-icon { background: rgba(79,142,247,0.16); }
  .sb-item:hover  .sb-item-icon { background: rgba(255,255,255,0.07); }

  .sb-divider { height: 1px; background: ${C.border}; margin: 6px 20px; flex-shrink: 0; }

  /* ── Status ── */
  .sb-status {
    margin: 8px 12px 0; flex-shrink: 0;
    display: flex; align-items: center; gap: 7px;
    background: rgba(0,229,160,0.06);
    border: 1px solid rgba(0,229,160,0.14);
    border-radius: 9px; padding: 7px 11px;
  }

  /* ── User card ── */
  .sb-user {
    margin: 10px 10px 14px; flex-shrink: 0;
    display: flex; align-items: center; gap: 10px;
    padding: 10px 12px; border-radius: 12px;
    background: rgba(255,255,255,0.04);
    border: 1px solid ${C.border};
  }
  .sb-user-avatar {
    width: 34px; height: 34px; border-radius: 10px;
    background: linear-gradient(135deg, ${C.accent}, ${C.accent2});
    display: flex; align-items: center; justify-content: center;
    font-size: 12px; font-weight: 700; color: white; flex-shrink: 0;
  }
  .sb-user-name {
    font-size: 12px; font-weight: 600; color: #E8EDF8;
    overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
  }
  .sb-user-role { font-size: 10px; color: ${C.muted}; }
  .sb-logout {
    margin-left: auto; width: 28px; height: 28px;
    border-radius: 8px; border: none;
    background: transparent; color: ${C.muted};
    font-size: 14px; cursor: pointer;
    display: flex; align-items: center; justify-content: center;
    transition: all 0.15s; flex-shrink: 0;
  }
  .sb-logout:hover { background: rgba(255,107,107,0.15); color: #FF6B6B; }

  /* ── Main content ── */
  .lr-main {
    margin-left: ${RAIL_W}px;
    flex: 1; min-height: 100vh;
    display: flex; flex-direction: column;
  }

  /* ── Topbar ── */
  .lr-topbar {
    position: sticky; top: 0; z-index: 100;
    height: 52px;
    background: #1e3a5fc9;
    backdrop-filter: blur(14px);
    -webkit-backdrop-filter: blur(14px);
    border-bottom: 1px solid ${C.border};
    display: flex; align-items: center;
    padding: 0 24px; gap: 10px;
    flex-shrink: 0;
  }
  .topbar-menu-btn {
    width: 32px; height: 32px;
    border-radius: 9px; border: none;
    background: rgba(255,255,255,0.06); color: ${C.muted};
    font-size: 15px; cursor: pointer;
    display: flex; align-items: center; justify-content: center;
    transition: all 0.15s; margin-right: 4px;
  }
  .topbar-menu-btn:hover { background: rgba(79,142,247,0.14); color: ${C.accent}; }
  .topbar-crumb {
    font-family: 'Syne', sans-serif;
    font-weight: 700; font-size: 13px; color: ${C.text};
    color: #E8EDF8;
  }
  .topbar-sep { color: ${C.muted}; font-size: 15px; }
  .topbar-page { font-size: 12px; color: ${C.muted}; }
  .topbar-right {
    margin-left: auto; display: flex; align-items: center; gap: 8px;
  }
  .topbar-pill {
    display: flex; align-items: center; gap: 5px;
    background: rgba(255,255,255,0.04);
    border: 1px solid ${C.border};
    border-radius: 100px; padding: 4px 11px;
    font-size: 11px; color: ${C.muted};
  }

  .lr-page { flex: 1; overflow-y: auto; }

  ::-webkit-scrollbar { width: 4px; }
  ::-webkit-scrollbar-track { background: transparent; }
  ::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.08); border-radius: 2px; }
  ::-webkit-scrollbar-thumb:hover { background: rgba(255,255,255,0.14); }
`;

/* ─── Nav items ──────────────────────────────────────────────────────────── */
const NAV = [
  { path: '/',           label: 'Dashboard',   icon: '◈' },
  { path: '/employees',  label: 'Employés',    icon: '⊞' },
  { path: '/notations',  label: 'Notations',   icon: '◎' },
  { path: '/promotions', label: 'Promotions',  icon: '⬡' },
];
const NAV2 = [
  { path: '/divisions', label: 'Divisions', icon: '⊟' },
];
const PAGE_NAMES = {
  '/':           'Tableau de bord',
  '/employees':  'Employés',
  '/notations':  'Notations',
  '/promotions': 'Promotions',
  '/divisions':  'Divisions & Services',
};

function initials(name = '') {
  return name.split(' ').slice(0, 2).map(w => w[0] || '').join('').toUpperCase() || 'A';
}

/* ─── Layout Component ───────────────────────────────────────────────────── */
export default function Layout() {
  const navigate = useNavigate();
  const location = useLocation();
  const user     = JSON.parse(localStorage.getItem('user') || '{}');

  const [open, setOpen] = useState(false);
  const hoverTimer      = useRef(null);

  /* hover sur le rail → ouvrir après 80ms */
  const onRailEnter = useCallback(() => {
    hoverTimer.current = setTimeout(() => setOpen(true), 80);
  }, []);
  const onRailLeave = useCallback(() => {
    clearTimeout(hoverTimer.current);
  }, []);

  /* quitter la sidebar → fermer */
  const onSidebarLeave = useCallback(() => setOpen(false), []);

  const handleLogout = async () => {
    try { await api.post('/v1/logout'); } catch {}
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  const close = () => setOpen(false);
  const currentPage = PAGE_NAMES[location.pathname] || '';

  return (
    <>
      <style>{STYLES}</style>

      <div className="lr-shell">

        {/* ══ RAIL ── toujours visible, icônes seulement ══════════ */}
        <div
          className="lr-rail"
          onMouseEnter={onRailEnter}
          onMouseLeave={onRailLeave}
        >

          {[...NAV, ...NAV2].map(item => (
            <Link
              key={item.path}
              to={item.path}
              className={`rail-icon${location.pathname === item.path ? ' active' : ''}`}
              data-tip={item.label}
              onClick={close}
            >
              {item.icon}
            </Link>
          ))}

          <div className="rail-spacer" />
          <div className="rail-avatar" title={user.name}>{initials(user.name)}</div>
        </div>

        {/* ══ BACKDROP ════════════════════════════════════════════ */}
        <div
          className={`lr-backdrop${open ? ' visible' : ''}`}
          onClick={close}
        />

        {/* ══ SIDEBAR COMPLÈTE (slide in) ═════════════════════════ */}
        <aside
          className={`lr-sidebar${open ? ' open' : ''}`}
          onMouseLeave={onSidebarLeave}
        >
          {/* Header */}
          <div className="sb-header">
            <div>
              <p className="sb-title">Gestion RH</p>
              <p className="sb-sub">Administration Publique</p>
            </div>
            <button className="sb-close" onClick={close}>✕</button>
          </div>

          {/* Nav principale */}
          <p className="sb-section-label">Navigation</p>
          <nav className="sb-nav">
            {NAV.map(item => (
              <Link
                key={item.path}
                to={item.path}
                className={`sb-item${location.pathname === item.path ? ' active' : ''}`}
                onClick={close}
              >
                <span className="sb-item-icon">{item.icon}</span>
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="sb-divider" />

          {/* Nav config */}
          <p className="sb-section-label">Configuration</p>
          <nav className="sb-nav">
            {NAV2.map(item => (
              <Link
                key={item.path}
                to={item.path}
                className={`sb-item${location.pathname === item.path ? ' active' : ''}`}
                onClick={close}
              >
                <span className="sb-item-icon">{item.icon}</span>
                {item.label}
              </Link>
            ))}
          </nav>


          <div style={{ flex: 1 }} />

          {/* User card */}
          <div className="sb-user">
            <div className="sb-user-avatar">{initials(user.name)}</div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <p className="sb-user-name">{user.name || 'Administrateur'}</p>
              <p className="sb-user-role">{user.role || 'admin'}</p>
            </div>
            <button className="sb-logout" onClick={handleLogout} title="Déconnexion">⎋</button>
          </div>
        </aside>

        {/* ══ MAIN CONTENT ════════════════════════════════════════ */}
        <div className="lr-main">

          {/* Topbar sticky */}
          <header className="lr-topbar">
            <button
              className="topbar-menu-btn"
              onClick={() => setOpen(o => !o)}
              title="Menu"
            >☰</button>
            <span className="topbar-crumb">Gestion RH</span>
            {currentPage && <>
              <span className="topbar-sep">›</span>
              <span className="topbar-page">{currentPage}</span>
            </>}
            <div className="topbar-right">
              <div className="topbar-pill">
                <div className="status-dot" style={{ width: 5, height: 5 }} />
                {new Date().toLocaleDateString('fr-FR', {
                  day: 'numeric', month: 'short', year: 'numeric',
                })}
              </div>
              <div className="topbar-pill">
                {user.name?.split(' ')[0] || 'Admin'}
              </div>
            </div>
          </header>

          {/* Page content */}
          <div className="lr-page">
            <Outlet />
          </div>
        </div>

        {/* ══ AI ASSISTANT ════════════════════════════════════════ */}
        <AIAssistant />
      </div>
    </>
  );
}