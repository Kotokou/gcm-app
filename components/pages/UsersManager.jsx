'use client';
import { useState } from 'react';

export default function UsersManager({ users, showNotif, fetchData, API_BASE }) {
  const [modal, setModal] = useState(false);
  const [form,  setForm]  = useState({ name: '', username: '', password: '', role: 'manager' });

  const addUser = async () => {
    if (!form.name || !form.username || !form.password) return;
    try {
      const res = await fetch(`${API_BASE}/users`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      });
      if (res.ok) {
        showNotif('✅ Compte créé');
        fetchData();
        setModal(false);
        setForm({ name: '', username: '', password: '', role: 'manager' });
      } else {
        showNotif('❌ Erreur lors de la création', true);
      }
    } catch (e) {
      showNotif('❌ Erreur réseau', true);
    }
  };

  const deleteUser = async (id) => {
    try {
      const res = await fetch(`${API_BASE}/users/${id}`, { method: 'DELETE' });
      if (res.ok) {
        showNotif('Compte supprimé');
        fetchData();
      }
    } catch (e) {
      showNotif('❌ Erreur réseau', true);
    }
  };

  const adminCount = users.filter(u => u.role === 'admin').length;

  return (
    <div className="pageWrap">
      <div className="pageHeader">
        <div className="flexBetween">
          <div>
            <div className="pageTitle">UTILISATEURS</div>
            <div className="pageSub">{users.length} compte(s)</div>
          </div>
          <button className="btnAccent" onClick={() => setModal(true)}>+ Créer un compte</button>
        </div>
      </div>

      <div className="pageBody">
        <div className="card">
          <div className="tableWrap">
            <table>
              <thead>
                <tr><th>NOM</th><th>IDENTIFIANT</th><th>PROFIL</th><th>ACTIONS</th></tr>
              </thead>
              <tbody>
                {users.map(u => {
                  const isLastAdmin = u.role === 'admin' && adminCount <= 1;
                  return (
                    <tr key={u.id}>
                      <td className="fw7">{u.name}</td>
                      <td className="fmono">{u.username}</td>
                      <td><span className={`tag ${u.role === 'admin' ? 'tagOrange' : 'tagBlue'}`}>{u.role === 'admin' ? 'ADMIN' : 'GÉRANT'}</span></td>
                      <td>
                        {!isLastAdmin
                          ? <button className="btnDel" onClick={() => deleteUser(u.id)}>Supprimer</button>
                          : <span className="textMuted fsm">—</span>}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {modal && (
        <div className="modalOverlay" onClick={e => e.target === e.currentTarget && setModal(false)}>
          <div className="modal">
            <div className="modalTitle">+ Nouveau Compte</div>
            {[
              { key: 'name',     label: 'Nom complet',  type: 'text',     ph: 'Jean DUPONT' },
              { key: 'username', label: 'Identifiant',  type: 'text',     ph: 'jean' },
              { key: 'password', label: 'Mot de passe', type: 'password', ph: '••••••' },
            ].map(f => (
              <div key={f.key} className="formGroup">
                <label className="formLabel">{f.label}</label>
                <input className="formInput" type={f.type} placeholder={f.ph}
                  value={form[f.key]} onChange={e => setForm({ ...form, [f.key]: e.target.value })} />
              </div>
            ))}
            <div className="formGroup">
              <label className="formLabel">Profil</label>
              <select className="formSelect" value={form.role} onChange={e => setForm({ ...form, role: e.target.value })}>
                <option value="manager">Gérant</option>
                <option value="admin">Administrateur</option>
              </select>
            </div>
            <div className="modalActions">
              <button className="btnSm" onClick={() => setModal(false)}>Annuler</button>
              <button className="btnAccent" onClick={addUser}>Créer</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
