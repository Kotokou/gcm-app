export const USERS_INIT = [
  { id: 1, name: 'DOTCOM ADMIN',   username: 'admin',  password: 'admin123',  role: 'admin' },
  { id: 2, name: 'Kassim BARBOZA', username: 'gerant', password: 'gerant123', role: 'manager' },
  { id: 3, name: 'GO DOTCOM',      username: 'user',   password: 'user123',   role: 'manager' },
];

export const CONSOLES_INIT = [
  { id: 1, name: 'PS2' }, { id: 2, name: 'PS3' }, { id: 3, name: 'PS4' },
  { id: 4, name: 'Xbox 360' }, { id: 5, name: 'Wii' }, { id: 6, name: 'Switch' },
];

export const TARIFFS_INIT = [
  { id:  1, cid: 1, dur: 10, price:  50 }, { id:  2, cid: 1, dur: 30, price: 100 },
  { id:  3, cid: 1, dur: 45, price: 150 }, { id:  4, cid: 1, dur: 60, price: 200 },
  { id:  5, cid: 2, dur: 10, price:  50 }, { id:  6, cid: 2, dur: 30, price: 100 },
  { id:  7, cid: 2, dur: 60, price: 200 },
  { id:  8, cid: 3, dur: 15, price: 100 }, { id:  9, cid: 3, dur: 30, price: 150 },
  { id: 10, cid: 3, dur: 60, price: 250 },
  { id: 11, cid: 4, dur: 10, price:  50 }, { id: 12, cid: 4, dur: 30, price: 100 },
  { id: 13, cid: 5, dur: 30, price:  75 }, { id: 14, cid: 5, dur: 60, price: 125 },
  { id: 15, cid: 6, dur: 30, price: 150 }, { id: 16, cid: 6, dur: 60, price: 250 },
];

export const POSTS_INIT = Array.from({ length: 8 }, (_, i) => ({
  id: i + 1,
  name: `POSTE ${i + 1}`,
  cid: [1, 2, 3, 4, 1, 5, 3, 6][i],
  status: 'ready',
  timeLeft: 0,
  sid: null,
}));

export const SALES_INIT = [
  { id: 1, pid: 2, cname: 'PS3',      dur: 30, price: 100, op: 'Kassim BARBOZA', date: new Date(Date.now() - 3_600_000).toISOString() },
  { id: 2, pid: 4, cname: 'Xbox 360', dur: 60, price: 200, op: 'GO DOTCOM',      date: new Date(Date.now() - 7_200_000).toISOString() },
  { id: 3, pid: 1, cname: 'PS2',      dur: 45, price: 150, op: 'Kassim BARBOZA', date: new Date(Date.now() - 86_400_000).toISOString() },
  { id: 4, pid: 6, cname: 'Wii',      dur: 30, price:  75, op: 'GO DOTCOM',      date: new Date(Date.now() - 172_800_000).toISOString() },
];

export const fmtTime  = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
export const fmtDate  = (iso) => new Date(iso).toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
export const fmtPrice = (p) => `${p.toLocaleString('fr-FR')} F`;

let _nid = 100;
export const uid = () => ++_nid;

export const ADMIN_MENU = [
  { sec: 'PRINCIPAL',     items: [{ id: 'dashboard', icon: '◉', label: 'Tableau de bord' }] },
  { sec: 'CONFIGURATION', items: [
    { id: 'posts',    icon: '🖥', label: 'Postes' },
    { id: 'consoles', icon: '🎮', label: 'Consoles' },
    { id: 'tariffs',  icon: '💰', label: 'Tarifs' },
  ]},
  { sec: 'GESTION', items: [
    { id: 'users',   icon: '👥', label: 'Utilisateurs' },
    { id: 'reports', icon: '📊', label: 'Rapports' },
    { id: 'license', icon: '🔑', label: 'Licence' },
  ]},
];

export const MANAGER_MENU = [
  { sec: 'PRINCIPAL', items: [
    { id: 'live',    icon: '◉', label: 'Postes en direct' },
    { id: 'reports', icon: '📊', label: 'Rapports' },
  ]},
];
