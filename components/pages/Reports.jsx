'use client';
import { fmtDate, fmtPrice } from '../../lib/data';

export default function Reports({ sales }) {
  const today      = new Date().toDateString();
  const todaySales = sales.filter(s => new Date(s.date).toDateString() === today);
  const totalToday = todaySales.reduce((a, s) => a + s.price, 0);
  const totalAll   = sales.reduce((a, s) => a + s.price, 0);
  const avgSale    = sales.length ? Math.round(totalAll / sales.length) : 0;

  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(); d.setDate(d.getDate() - 6 + i);
    const key = d.toDateString();
    const tot = sales.filter(s => new Date(s.date).toDateString() === key).reduce((a, s) => a + s.price, 0);
    return { label: d.toLocaleDateString('fr-FR', { weekday: 'short' }), tot };
  });
  const maxV = Math.max(...days.map(d => d.tot), 1);

  return (
    <div className="pageWrap">
      <div className="pageHeader">
        <div className="pageTitle">RAPPORTS DE VENTES</div>
        <div className="pageSub">Historique complet des sessions</div>
      </div>

      <div className="pageBody">
        <div className="statsGrid3">
          <div className="statCard">
            <div className="statLabel">Ventes aujourd'hui</div>
            <div className="statValue" style={{ fontSize: 20 }}>{fmtPrice(totalToday)}</div>
            <div className="statUnit">{todaySales.length} session(s)</div>
            <div className="statBar" style={{ background: 'var(--green)' }} />
          </div>
          <div className="statCard">
            <div className="statLabel">Total historique</div>
            <div className="statValue" style={{ fontSize: 20 }}>{fmtPrice(totalAll)}</div>
            <div className="statUnit">{sales.length} session(s)</div>
            <div className="statBar" style={{ background: 'var(--accent)' }} />
          </div>
          <div className="statCard">
            <div className="statLabel">Moyenne / session</div>
            <div className="statValue" style={{ fontSize: 20 }}>{fmtPrice(avgSale)}</div>
            <div className="statUnit">par transaction</div>
            <div className="statBar" style={{ background: 'var(--accent2)' }} />
          </div>
        </div>

        <div className="card mb5">
          <div className="cardTitle">Revenus — 7 derniers jours</div>
          <div className="chartBars">
            {days.map((d, i) => (
              <div key={i} className="chartBarWrap">
                <div className="chartBar" style={{ height: `${Math.max((d.tot / maxV) * 100, d.tot > 0 ? 8 : 2)}%` }} />
                <div className="chartBarLabel">{d.label}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <div className="cardTitle">Détail des transactions</div>
          <div className="tableWrap">
            <table>
              <thead>
                <tr><th>DATE</th><th>POSTE</th><th>CONSOLE</th><th>DURÉE</th><th>MONTANT</th><th>OPÉRATEUR</th></tr>
              </thead>
              <tbody>
                {[...sales].reverse().map(s => (
                  <tr key={s.id}>
                    <td className="fmono fsm">{fmtDate(s.date)}</td>
                    <td>Poste {s.pid}</td>
                    <td><span className="tag tagBlue">{s.cname}</span></td>
                    <td>{s.dur} min</td>
                    <td className="textGreen fw7">{fmtPrice(s.price)}</td>
                    <td className="textMuted">{s.op}</td>
                  </tr>
                ))}
                {sales.length === 0 && (
                  <tr><td colSpan={6} className="textMuted" style={{ textAlign: 'center', padding: 32 }}>Aucune vente enregistrée</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
