'use client';
import { useState } from 'react';

export default function PostsManager({ posts, consoles, showNotif, fetchData, API_BASE }) {
  const [modal, setModal] = useState(false);
  const [form,  setForm]  = useState({ name: '', cid: consoles[0]?.id || 1 });

  const addPost = async () => {
    if (!form.name.trim()) return;
    try {
      const res = await fetch(`${API_BASE}/postes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: form.name, cid: +form.cid })
      });
      if (res.ok) {
        showNotif('✅ Poste ajouté');
        fetchData();
        setModal(false);
        setForm({ name: '', cid: consoles[0]?.id || 1 });
      }
    } catch (e) {
      showNotif('❌ Erreur réseau', true);
    }
  };

  const deletePost = async (id) => {
    try {
      const res = await fetch(`${API_BASE}/postes/${id}`, { method: 'DELETE' });
      if (res.ok) {
        showNotif('Poste supprimé');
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
            <div className="pageTitle">GESTION DES POSTES</div>
            <div className="pageSub">{posts.length} poste(s) configuré(s)</div>
          </div>
          <button className="btnAccent" onClick={() => setModal(true)}>+ Ajouter un poste</button>
        </div>
      </div>

      <div className="pageBody">
        <div className="card">
          <div className="tableWrap">
            <table>
              <thead>
                <tr><th>NOM</th><th>CONSOLE</th><th>STATUT</th><th>ACTIONS</th></tr>
              </thead>
              <tbody>
                {posts.map(p => {
                  const cn = consoles.find(c => c.id === p.cid)?.name || '—';
                  return (
                    <tr key={p.id}>
                      <td className="fw7">{p.name}</td>
                      <td><span className="tag tagBlue">{cn}</span></td>
                      <td><span className={`tag ${p.status === 'active' ? 'tagGreen' : 'tagOrange'}`}>{p.status === 'active' ? 'En jeu' : 'Libre'}</span></td>
                      <td>
                        {p.status !== 'active'
                          ? <button className="btnDel" onClick={() => deletePost(p.id)}>Supprimer</button>
                          : <span className="textMuted fsm">En cours</span>}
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
            <div className="modalTitle">+ Nouveau Poste</div>
            <div className="formGroup">
              <label className="formLabel">Nom du poste</label>
              <input className="formInput" value={form.name} placeholder="ex: POSTE 9"
                onChange={e => setForm({ ...form, name: e.target.value })} />
            </div>
            <div className="formGroup">
              <label className="formLabel">Console par défaut</label>
              <select className="formSelect" value={form.cid} onChange={e => setForm({ ...form, cid: +e.target.value })}>
                {consoles.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div className="modalActions">
              <button className="btnSm" onClick={() => setModal(false)}>Annuler</button>
              <button className="btnAccent" onClick={addPost}>Créer le poste</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
