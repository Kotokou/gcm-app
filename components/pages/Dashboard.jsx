'use client';
import { fmtDate, fmtPrice } from '../../lib/data';

export default function Dashboard({ posts, sales, users, consoles }) {
  const today      = new Date().toDateString();
  const todaySales = sales.filter(s => new Date(s.date).toDateString() === today);
  const totalToday = todaySales.reduce((a, s) => a + s.price, 0);
  const weekAgo    = new Date(Date.now() - 7 * 86_400_000);
  const weekSales  = sales.filter(s => new Date(s.date) > weekAgo);
  const totalWeek  = weekSales.reduce((a, s) => a + s.price, 0);
  const activePosts = posts.filter(p => p.status === 'active').length;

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
        <div className="pageTitle">TABLEAU DE BORD</div>
        <div className="pageSub">{new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</div>
      </div>

      <div className="pageBody">
        <div className="statsGrid">
          <div className="statCard">
            <div className="statLabel">Revenu aujourd'hui</div>
            <div className="statValue" style={{ fontSize: 20 }}>{fmtPrice(totalToday)}</div>
            <div className="statUnit">{todaySales.length} vente(s)</div>
            <div className="statBar" style={{ background: 'var(--green)' }} />
          </div>
          <div className="statCard">
            <div className="statLabel">Revenu semaine</div>
            <div className="statValue" style={{ fontSize: 20 }}>{fmtPrice(totalWeek)}</div>
            <div className="statUnit">{weekSales.length} vente(s)</div>
            <div className="statBar" style={{ background: 'var(--accent)' }} />
          </div>
          <div className="statCard">
            <div className="statLabel">Postes actifs</div>
            <div className="statValue">{activePosts}</div>
            <div className="statUnit">sur {posts.length} postes</div>
            <div className="statBar" style={{ background: 'var(--accent2)' }} />
          </div>
          <div className="statCard">
            <div className="statLabel">Gérants</div>
            <div className="statValue">{users.filter(u => u.role === 'manager').length}</div>
            <div className="statUnit">comptes</div>
            <div className="statBar" style={{ background: 'var(--yellow)' }} />
          </div>
        </div>

        <div className="twoCol mb5">
          <div className="card">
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
            <div className="cardTitle">État des postes</div>
            <div style={{ overflowY: 'auto', maxHeight: 150 }}>
              <table>
                <tbody>
                  {posts.map(p => (
                    <tr key={p.id}>
                      <td className="fw7">Poste {p.id}</td>
                      <td><span className="tag tagBlue">{consoles.find(c => c.id === p.cid)?.name || '—'}</span></td>
                      <td><span className={`tag ${p.status === 'active' ? 'tagGreen' : 'tagOrange'}`}>{p.status === 'active' ? '● En jeu' : '● Libre'}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="cardTitle">Dernières transactions</div>
          <div className="tableWrap">
            <table>
              <thead>
                <tr><th>DATE</th><th>POSTE</th><th>CONSOLE</th><th>DURÉE</th><th>MONTANT</th><th>OPÉRATEUR</th></tr>
              </thead>
              <tbody>
                {[...sales].reverse().slice(0, 8).map(s => (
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
                  <tr><td colSpan={6} className="textMuted" style={{ textAlign: 'center', padding: 24 }}>Aucune vente</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
