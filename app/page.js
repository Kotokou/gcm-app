'use client';
import { useState, useRef, useCallback, useEffect } from 'react';
import Login          from '../components/Login';
import Sidebar        from '../components/Sidebar';
import Notification   from '../components/Notification';
import LivePosts      from '../components/pages/LivePosts';
import Dashboard      from '../components/pages/Dashboard';
import PostsManager   from '../components/pages/PostsManager';
import ConsolesManager from '../components/pages/ConsolesManager';
import TariffsManager from '../components/pages/TariffsManager';
import UsersManager   from '../components/pages/UsersManager';
import Reports        from '../components/pages/Reports';
import License        from '../components/pages/License';

const API_BASE = 'http://localhost:3005/api';

export default function Home() {
  const [currentUser, setCurrentUser] = useState(null);
  const [page,        setPage]        = useState('dashboard');

  const [posts,    setPosts]    = useState([]);
  const [consoles, setConsoles] = useState([]);
  const [tariffs,  setTariffs]  = useState([]);
  const [sales,    setSales]    = useState([]);
  const [users,    setUsers]    = useState([]);
  const [notif,    setNotif]    = useState(null);
  const [license,  setLicense]  = useState({ valid: true, loading: true });

  const notifTimer = useRef(null);

  const showNotif = useCallback((msg, isErr = false) => {
    setNotif({ msg, type: isErr ? 'err' : 'ok' });
    clearTimeout(notifTimer.current);
    notifTimer.current = setTimeout(() => setNotif(null), 3500);
  }, []);

  const fetchData = useCallback(async () => {
    try {
      // Basic polling for statuses and sales
      const [sp, ss, sl, su, sc, st] = await Promise.all([
        fetch(`${API_BASE}/postes`),
        fetch(`${API_BASE}/sales`),
        fetch(`${API_BASE}/license/status`),
        fetch(`${API_BASE}/users`),
        fetch(`${API_BASE}/consoles`),
        fetch(`${API_BASE}/tariffs`)
      ]);

      if (sp.ok) setPosts(await sp.json());
      if (ss.ok) setSales(await ss.json());
      if (sl.ok) setLicense({ ...await sl.json(), loading: false });
      if (su.ok) setUsers(await su.json());
      if (sc.ok) setConsoles(await sc.json());
      if (st.ok) setTariffs(await st.json());
    } catch (e) {
      console.error('Fetch error:', e);
    }
  }, []);

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 5000);
    return () => clearInterval(interval);
  }, [fetchData]);

  const addSale = async (sale) => {
    try {
      const res = await fetch(`${API_BASE}/sales`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(sale)
      });
      if (res.ok) fetchData();
    } catch (e) {
      showNotif('Erreur lors de l\'enregistrement de la vente', true);
    }
  };

  const handleLogin = (user) => {
    setCurrentUser(user);
    setPage(user.role === 'admin' ? 'dashboard' : 'live');
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setPage('dashboard');
  };

  const handleActivate = async (code) => {
    try {
      const res = await fetch(`${API_BASE}/license/activate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code })
      });
      if (res.ok) {
        showNotif('Licence activée avec succès !');
        fetchData();
      } else {
        showNotif('Code invalide', true);
      }
    } catch (e) {
      showNotif('Erreur lors de l\'activation', true);
    }
  };

  if (!currentUser) {
    return <Login users={users} onLogin={handleLogin} />;
  }

  if (!license.loading && !license.valid && page !== 'license') {
    return (
      <div className="loginBg">
        <div className="loginCard" style={{ textAlign: 'center' }}>
          <div className="loginIcon">🔑</div>
          <div className="loginTitle">LICENCE EXPIRÉE</div>
          <p className="textMuted mb5">Votre accès au logiciel a été suspendu. Veuillez renouveler votre abonnement.</p>
          <button className="btnPrimary" onClick={() => setPage('license')}>Saisir une licence</button>
          <button className="btnSm mt4" style={{ marginTop: 15 }} onClick={handleLogout}>Se déconnecter</button>
        </div>
      </div>
    );
  }

  const renderPage = () => {
    const commonProps = { showNotif, fetchData, API_BASE };
    if (currentUser.role === 'admin') {
      switch (page) {
        case 'dashboard': return <Dashboard posts={posts} sales={sales} users={users} consoles={consoles} />;
        case 'posts':     return <PostsManager posts={posts} consoles={consoles} {...commonProps} />;
        case 'consoles':  return <ConsolesManager consoles={consoles} tariffs={tariffs} {...commonProps} />;
        case 'tariffs':   return <TariffsManager tariffs={tariffs} consoles={consoles} {...commonProps} />;
        case 'users':     return <UsersManager users={users} {...commonProps} />;
        case 'reports':   return <Reports sales={sales} />;
        case 'license':   return <License license={license} onActivate={handleActivate} />;
        default:          return null;
      }
    } else {
      switch (page) {
        case 'live':    return <LivePosts posts={posts} consoles={consoles} tariffs={tariffs} addSale={addSale} currentUser={currentUser} {...commonProps} />;
        case 'reports': return <Reports sales={sales} />;
        case 'license': return <License license={license} onActivate={handleActivate} />;
        default:        return null;
      }
    }
  };

  return (
    <div className="appShell">
      <Sidebar user={currentUser} page={page} setPage={setPage} onLogout={handleLogout} />
      <div className="mainContent">{renderPage()}</div>
      <Notification notif={notif} />
    </div>
  );
}
