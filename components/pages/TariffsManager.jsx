'use client';
import { useState } from 'react';
import { fmtPrice } from '../../lib/data';

export default function TariffsManager({ tariffs, consoles, showNotif, fetchData, API_BASE }) {
  const [activeCid, setActiveCid] = useState(consoles[0]?.id || 1);
  const [modal,     setModal]     = useState(false);
  const [form,      setForm]      = useState({ dur: '', price: '' });

  const filtered   = tariffs.filter(t => t.cid === activeCid).sort((a, b) => a.dur - b.dur);
  const consoleName = consoles.find(c => c.id === activeCid)?.name || '';

  const addTariff = async () => {
    const dur   = parseInt(form.dur);
    const price = parseInt(form.price);
    if (!dur || !price) return;
    try {
      const res = await fetch(`${API_BASE}/tariffs`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cid: activeCid, dur, price })
      });
      if (res.ok) {
        showNotif('✅ Tarif ajouté');
        fetchData();
        setModal(false);
        setForm({ dur: '', price: '' });
      }
    } catch (e) {
      showNotif('❌ Erreur réseau', true);
    }
  };

  const deleteTariff = async (id) => {
    try {
      const res = await fetch(`${API_BASE}/tariffs/${id}`, { method: 'DELETE' });
      if (res.ok) {
        showNotif('Tarif supprimé');
        fetchData();
      }
    } catch (e) {
      showNotif('❌ Erreur réseau', true);
    }
  };

  return (
    <div className="pageWrap">
      <div className="pageHeader">
        <div className="pageTitle">GRILLE TARIFAIRE</div>
        <div className="pageSub">Configuration des tarifs par console</div>
      </div>

      <div className="pageBody">
        <div className="flexWrap mb4">
          {consoles.map(c => (
            <button
              key={c.id}
              className={`btnSm${activeCid === c.id ? ' activeFilter' : ''}`}
              onClick={() => setActiveCid(c.id)}
            >{c.name}</button>
          ))}
        </div>

        <div className="card">
          <div className="flexBetween mb4">
            <div className="cardTitle" style={{ margin: 0 }}>Tarifs — {consoleName}</div>
            <button className="btnAccent" onClick={() => setModal(true)}>+ Ajouter un tarif</button>
          </div>
          <div className="tableWrap">
            <table>
              <thead>
                <tr><th>DURÉE</th><th>PRIX</th><th>ACTIONS</th></tr>
              </thead>
              <tbody>
                {filtered.map(t => (
                  <tr key={t.id}>
                    <td className="fw7">{t.dur} min</td>
                    <td className="textGreen fw7">{fmtPrice(t.price)}</td>
                    <td><button className="btnDel" onClick={() => deleteTariff(t.id)}>Supprimer</button></td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr><td colSpan={3} className="textMuted" style={{ textAlign: 'center', padding: 24 }}>Aucun tarif pour cette console</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {modal && (
        <div className="modalOverlay" onClick={e => e.target === e.currentTarget && setModal(false)}>
          <div className="modal">
            <div className="modalTitle">+ Nouveau Tarif — {consoleName}</div>
            <div className="formGroup">
              <label className="formLabel">Durée (minutes)</label>
              <input className="formInput" type="number" placeholder="ex: 30" value={form.dur}
                onChange={e => setForm({ ...form, dur: e.target.value })} />
            </div>
            <div className="formGroup">
              <label className="formLabel">Prix (F CFA)</label>
              <input className="formInput" type="number" placeholder="ex: 100" value={form.price}
                onChange={e => setForm({ ...form, price: e.target.value })} />
            </div>
            <div className="modalActions">
              <button className="btnSm" onClick={() => setModal(false)}>Annuler</button>
              <button className="btnAccent" onClick={addTariff}>Ajouter</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
