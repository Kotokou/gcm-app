const { app, BrowserWindow } = require('electron');
const { spawn } = require('child_process');
const path = require('path');

let serverProcess;

function createWindow() {
  const win = new BrowserWindow({
    width: 1280,
    height: 800,
    icon: path.join(__dirname, 'public/favicon.ico'),
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true
    }
  });

  // En développement, on attend que Next.js soit prêt (ou on pointe vers le port dev)
  // En production, on chargerait le fichier statique ou on lancerait next start
  const isDev = process.env.NODE_ENV === 'development';
  
  if (isDev) {
    win.loadURL('http://localhost:3000');
    win.webContents.openDevTools();
  } else {
    // Pour la prod, on peut soit lancer 'next start' en arrière-plan, soit utiliser un export statique
    win.loadURL('http://localhost:3000'); 
  }
}

app.whenReady().then(() => {
  console.log('🚀 Démarrage Electron...');
  
  // Lancer le serveur backend
  serverProcess = spawn('node', [path.join(__dirname, 'server/index.js')], {
    stdio: 'inherit',
    env: { ...process.env, PORT: 3005 }
  });

  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    if (serverProcess) serverProcess.kill();
    app.quit();
  }
});

process.on('exit', () => {
  if (serverProcess) serverProcess.kill();
});
