'use client';
import { useState } from 'react';
import { fmtTime, fmtPrice } from '../../lib/data';

function SellModal({ post, consoles, tariffs, onConfirm, onClose }) {
  const [selCid,    setSelCid]    = useState(post.cid || 1);
  const [selTariff, setSelTariff] = useState(null);

  const available = tariffs.filter(t => t.cid === selCid).sort((a, b) => a.dur - b.dur);
  const consoleName = consoles.find(c => c.id === selCid)?.name || '';

  const handleConsoleChange = (e) => { setSelCid(+e.target.value); setSelTariff(null); };

  return (
    <div className="modalOverlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modalTitle">🎮 Nouvelle Vente — {post.name}</div>

        <div className="formGroup">
          <label className="formLabel">Console</label>
          <select className="formSelect" value={selCid} onChange={handleConsoleChange}>
            {consoles.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>

        <div className="formGroup">
          <label className="formLabel">Durée &amp; Tarif</label>
          {available.length === 0 ? (
            <p className="textMuted" style={{ fontSize: 13 }}>Aucun tarif configuré.</p>
          ) : (
            <div className="tarifGrid">
              {available.map(t => (
                <div
                  key={t.id}
                  className={`tarifOpt${selTariff?.id === t.id ? ' sel' : ''}`}
                  onClick={() => setSelTariff(t)}
                >
                  <div className="dur">{t.dur} min</div>
                  <div className="price">{fmtPrice(t.price)}</div>
                </div>
              ))}
            </div>
          )}
        </div>

        {selTariff && (
          <div className="recap">
            <div className="recapLabel">Récapitulatif</div>
            <div className="recapVal">
              {consoleName} · {selTariff.dur} min · <span className="textGreen">{fmtPrice(selTariff.price)}</span>
            </div>
          </div>
        )}

        <div className="modalActions">
          <button className="btnSm" onClick={onClose}>Annuler</button>
          <button
            className="btnAccent"
            disabled={!selTariff}
            onClick={() => selTariff && onConfirm(post, selCid, consoleName, selTariff)}
          >
            ▶ Démarrer la session
          </button>
        </div>
      </div>
    </div>
  );
}

export default function LivePosts({ posts, consoles, tariffs, addSale, currentUser, showNotif, API_BASE }) {
  const [sellModal, setSellModal] = useState(null);

  const handleSell = async (post, cid, consoleName, tariff) => {
    try {
      const res = await fetch(`${API_BASE}/postes/${post.id}/start`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ duration: tariff.dur, cid })
      });
      
      if (res.ok) {
        addSale({ 
          pid: post.id, 
          cname: consoleName, 
          dur: tariff.dur, 
          price: tariff.price, 
          op: currentUser.name 
        });
        setSellModal(null);
        showNotif(`✅ ${post.name} · ${consoleName} · ${tariff.dur} min`);
      }
    } catch (e) {
      showNotif('Erreur lors du démarrage', true);
    }
  };

  const handleStop = async (post) => {
    try {
      const res = await fetch(`${API_BASE}/postes/${post.id}/stop`, { method: 'POST' });
      if (res.ok) {
        showNotif(`⏹ Session arrêtée — ${post.name}`);
      }
    } catch (e) {
      showNotif('Erreur lors de l\'arrêt', true);
    }
  };

  const activeCount = posts.filter(p => p.status === 'active').length;

  return (
    <div className="pageWrap">
      <div className="pageHeader">
        <div className="pageTitle">POSTES EN TEMPS RÉEL</div>
        <div className="pageSub">Vue live · {activeCount} session(s) active(s) sur {posts.length} postes</div>
      </div>

      <div className="pageBody">
        <div className="postsGrid">
          {posts.map(post => {
            const isActive = post.status === 'active';
            const cn = consoles.find(c => c.id === post.cid)?.name || '—';
            const timerCls = post.timeLeft < 60 ? ' danger' : post.timeLeft < 180 ? ' warn' : '';
            return (
              <div key={post.id} className={`postCard${isActive ? ' active' : ''}`}>
                <div className="postNum">POSTE {post.id}</div>
                <div>
                  <span className={`postBadge ${isActive ? 'badgeActive' : 'badgeReady'}`}>
                    {isActive ? '● EN JEU' : '● LIBRE'}
                  </span>
                </div>
                <div className="postConsoleName">{cn}</div>
                {isActive ? (
                  <>
                    <div className={`postTimer${timerCls}`}>{fmtTime(post.timeLeft)}</div>
                    <button className="btnStop" onClick={() => handleStop(post)}>⏹ Terminer</button>
                  </>
                ) : (
                  <>
                    <div className="postTimerIdle">--:--</div>
                    <button className="btnSell" onClick={() => setSellModal(post)}>▶ Vendre</button>
                  </>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {sellModal && (
        <SellModal
          post={sellModal}
          consoles={consoles}
          tariffs={tariffs}
          onConfirm={handleSell}
          onClose={() => setSellModal(null)}
        />
      )}
    </div>
  );
}
