'use client';
import { ADMIN_MENU, MANAGER_MENU } from '../lib/data';

export default function Sidebar({ user, page, setPage, onLogout }) {
  const menu = user.role === 'admin' ? ADMIN_MENU : MANAGER_MENU;
  return (
    <div className="sidebar">
      <div className="sidebarHeader">
        <div className="sidebarLogo">🎮 GC MANAGER</div>
        <div className="sidebarName">{user.name}</div>
        <span className={`sidebarRole ${user.role === 'admin' ? 'roleAdmin' : 'roleManager'}`}>
          {user.role === 'admin' ? 'ADMINISTRATEUR' : 'GÉRANT'}
        </span>
      </div>

      <nav className="sidebarNav">
        {menu.map((section, si) => (
          <div key={si}>
            <div className="navSection">{section.sec}</div>
            {section.items.map(item => (
              <div
                key={item.id}
                className={`navItem${page === item.id ? ' active' : ''}`}
                onClick={() => setPage(item.id)}
              >
                <span className="navIcon">{item.icon}</span>
                {item.label}
              </div>
            ))}
          </div>
        ))}
      </nav>

      <div className="sidebarFooter">
        <button className="btnLogout" onClick={onLogout}>⏻  Se déconnecter</button>
      </div>
    </div>
  );
}
