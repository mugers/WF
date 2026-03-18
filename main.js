const { app, BrowserWindow, Tray, Menu, dialog } = require('electron');
const path = require('path');
const fs = require('fs');

let mainWindow;
let tray = null;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1100,
    height: 850,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false,
      backgroundThrottling: false 
    },
    backgroundColor: '#0f172a',
    show: false // Só mostra quando estiver pronto para evitar telas brancas
  });

  const indexPath = path.join(__dirname, 'index.html');
  
  // Verificação crítica: o ficheiro HTML existe?
  if (!fs.existsSync(indexPath)) {
    dialog.showErrorBox(
      "Ficheiro em falta", 
      "Não foi encontrado o ficheiro 'index.html' na pasta do projeto. Certifica-te de que o guardaste com este nome exato."
    );
    app.quit();
    return;
  }

  mainWindow.loadFile('index.html');

  // Tenta carregar o ícone de forma ultra-segura
  const iconPath = path.join(__dirname, 'icon.png');
  if (fs.existsSync(iconPath)) {
    try {
      mainWindow.setIcon(iconPath);
    } catch (e) {
      console.log("Erro ao definir ícone da janela.");
    }
  }

  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
  });

  mainWindow.on('closed', function () {
    mainWindow = null;
  });
}

app.whenReady().then(() => {
  createWindow();

  // Configuração da bandeja (Tray) protegida por try-catch
  const iconPath = path.join(__dirname, 'icon.png');
  if (fs.existsSync(iconPath)) {
    try {
      tray = new Tray(iconPath);
      const contextMenu = Menu.buildFromTemplate([
        { label: 'Abrir FocusCore', click: () => mainWindow.show() },
        { label: 'Sair', click: () => app.quit() }
      ]);
      tray.setToolTip('FocusCore AI');
      tray.setContextMenu(contextMenu);
    } catch (e) {
      console.log("Falha ao criar ícone na bandeja.");
    }
  }

  app.on('activate', function () {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', function () {
  if (process.platform !== 'darwin') app.quit();
});