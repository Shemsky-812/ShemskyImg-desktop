const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const path = require('path');
const fs = require('fs');

function createWindow() {
  const win = new BrowserWindow({
    width: 1400,
    height: 900,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      webSecurity: false       // 允许跨域（Electron 环境）
    }
  });
  win.loadFile('index.html');
}

ipcMain.handle('save-image', async (event, { dataUrl, filename }) => {
  const result = await dialog.showSaveDialog({
    title: '保存图片',
    defaultPath: path.join(app.getPath('pictures'), filename),
    filters: [{ name: 'Images', extensions: ['png', 'jpg', 'jpeg'] }]
  });

  if (!result.canceled && result.filePath) {
    const base64Data = dataUrl.replace(/^data:image\/\w+;base64,/, '');
    const buffer = Buffer.from(base64Data, 'base64');
    fs.writeFileSync(result.filePath, buffer);
    return { success: true };
  }
  return { success: false };
});

app.whenReady().then(createWindow);