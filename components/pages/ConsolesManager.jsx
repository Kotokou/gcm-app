'use client';
import { useState } from 'react';

export default function ConsolesManager({ consoles, showNotif, fetchData, API_BASE }) {
  const [modal, setModal] = useState(false);
  const [name,  setName]  = useState('');

  const addConsole = async () => {
    if (!name.trim()) return;
    try {
      const res = await fetch(`${API_BASE}/consoles`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name })
      });
      if (res.ok) {
        showNotif('✅ Console ajoutée');
        fetchData();
        setModal(false);
        setName('');
      }
    } catch (e) {
      showNotif('❌ Erreur réseau', true);
    }
  };

  const deleteConsole = async (id) => {
    try {
      const res = await fetch(`${API_BASE}/consoles/${id}`, { method: 'DELETE' });
      if (res.ok) {
        showNotif('Console supprimée');
        fetchData();
      }
    } catch (e) {
      showNotif('❌ Erreur réseau', true);
    }
  };

  return (
    <div className="pageWrap">
      <div className="pageHeader">
        <div className="flexBetween">
          <div>
            <div className="pageTitle">CONSOLES</div>
            <div className="pageSub">{consoles.length} console(s) enregistrée(s)</div>
          </div>
          <button className="btnAccent" onClick={() => setModal(true)}>+ Ajouter</button>
        </div>
      </div>

      <div className="pageBody">
        <div className="card">
          <div className="tableWrap">
            <table>
              <thead>
                <tr><th>NOM</th><th>ID</th><th>ACTIONS</th></tr>
              </thead>
              <tbody>
                {consoles.map(c => (
                  <tr key={c.id}>
                    <td className="fw7">{c.name}</td>
                    <td className="fmono textMuted">#{c.id}</td>
                    <td><button className="btnDel" onClick={() => deleteConsole(c.id)}>Supprimer</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {modal && (
        <div className="modalOverlay" onClick={e => e.target === e.currentTarget && setModal(false)}>
          <div className="modal">
            <div className="modalTitle">+ Nouvelle Console</div>
            <div className="formGroup">
              <label className="formLabel">Nom</label>
              <input className="formInput" value={name} placeholder="ex: PS5"
                onChange={e => setName(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && addConsole()} />
            </div>
            <div className="modalActions">
              <button className="btnSm" onClick={() => setModal(false)}>Annuler</button>
              <button className="btnAccent" onClick={addConsole}>Ajouter</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
