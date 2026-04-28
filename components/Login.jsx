'use client';
import { useState } from 'react';

export default function Login({ users, onLogin }) {
  const [role, setRole]     = useState('manager');
  const [username, setUser] = useState('');
  const [password, setPass] = useState('');
  const [error, setError]   = useState('');

  const handleLogin = () => {
    const found = users.find(
      u => u.username === username && u.password === password && u.role === role
    );
    if (found) { setError(''); onLogin(found); }
    else setError('Identifiants incorrects. Vérifiez votre profil.');
  };

  const fillDemo = (u, p) => { setUser(u); setPass(p); setError(''); };

  return (
    <div className="loginBg">
      <div className="loginGrid" />
      <div className="loginCard">
        <div className="loginLogo">
          <div className="loginIcon">🎮</div>
          <div className="loginTitle">GC MANAGER</div>
          <div className="loginSub">GAME CENTER MANAGEMENT SYSTEM</div>
        </div>

        <div className="loginTabs">
          <button
            className={`tabBtn${role === 'manager' ? ' active' : ''}`}
            onClick={() => { setRole('manager'); setError(''); }}
          >👤 GÉRANT</button>
          <button
            className={`tabBtn${role === 'admin' ? ' active' : ''}`}
            onClick={() => { setRole('admin'); setError(''); }}
          >⚙️ ADMIN</button>
        </div>

        <div className="formGroup">
          <label className="formLabel">Nom d'utilisateur</label>
          <input
            className="formInput"
            value={username}
            placeholder={role === 'admin' ? 'admin' : 'gerant'}
            onChange={e => setUser(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleLogin()}
          />
        </div>

        <div className="formGroup">
          <label className="formLabel">Mot de passe</label>
          <input
            className="formInput"
            type="password"
            value={password}
            placeholder="••••••••"
            onChange={e => setPass(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleLogin()}
          />
        </div>

        <button className="btnPrimary" onClick={handleLogin}>SE CONNECTER →</button>

        {error && <p className="loginError">{error}</p>}

        <div className="loginHint">
          <p>Comptes de démonstration :</p>
          <p>Gérant → <span onClick={() => fillDemo('gerant', 'gerant123')}>gerant / gerant123</span></p>
          <p>Admin &nbsp;→ <span onClick={() => fillDemo('admin', 'admin123')}>admin / admin123</span></p>
        </div>
      </div>
    </div>
  );
}
