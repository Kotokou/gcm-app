'use client';
import { useState } from 'react';

export default function License({ license, onActivate }) {
  const [code, setCode] = useState('');

  const expiryDate = license.expiry ? new Date(license.expiry).toLocaleDateString('fr-FR') : '—';
  const daysLeft = license.expiry ? Math.ceil((new Date(license.expiry) - new Date()) / (1000 * 60 * 60 * 24)) : 0;

  return (
    <div className="pageWrap">
      <div className="pageHeader">
        <div className="pageTitle">LICENCE</div>
        <div className="pageSub">Gestion de la licence système</div>
      </div>
      <div className="pageBody">
        <div className="licenseBlock" style={{ borderColor: license.valid ? 'var(--green)' : 'var(--red)' }}>
          <div className="textMuted fsm" style={{ letterSpacing: 1.5, textTransform: 'uppercase' }}>
            {license.valid ? 'Licence active' : 'Licence expirée'}
          </div>
          <div className="licenseCode" style={{ color: license.valid ? 'var(--accent)' : 'var(--red)' }}>
            {license.valid ? 'GCM-XXXX-XXXX-XXXX' : '---- ---- ---- ----'}
          </div>
          <div className="textMuted fsm">Expire le {expiryDate}</div>
          <div style={{ marginTop: 20 }}>
            <div className="textMuted fsm" style={{ marginBottom: 4 }}>Jours restants</div>
            <div className="licenseDays" style={{ color: license.valid ? 'var(--green)' : 'var(--red)' }}>
              {Math.max(0, daysLeft)}
            </div>
          </div>
        </div>

        <div className="card" style={{ marginTop: 18, maxWidth: 460 }}>
          <div className="cardTitle">Activer / Renouveler</div>
          <div className="formGroup">
            <label className="formLabel">Code alphanumérique</label>
            <input 
              className="formInput" 
              placeholder="Saisissez votre code"
              value={code} 
              onChange={e => setCode(e.target.value)} 
            />
          </div>
          <button 
            className="btnPrimary" 
            style={{ width: '100%', marginTop: 10 }}
            onClick={() => { onActivate(code); setCode(''); }}
          >
            Activer la licence
          </button>
          <div className="loginHint" style={{ marginTop: 15 }}>
            <p>Le code est généré après paiement. Contactez le support pour obtenir un code.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
