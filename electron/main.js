// electron/main.js
const { app, BrowserWindow } = require('electron');
const path = require('path');

function createWindow() {
  const win = new BrowserWindow({
    width: 1200,
    height: 800,
    title: "Booking Pro System",
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false, // เพื่อความง่ายในการ demo
    },
    autoHideMenuBar: true, // ซ่อนเมนูบาร์ด้านบนให้ดูคลีนๆ
  });

  // ในโหมด Production (ตอนเป็น .exe) จะดึงไฟล์จาก folder dist
  // ในโหมด Dev จะดึงจาก localhost (ถ้าคุณ setup ไว้)
  // แต่เพื่อความง่าย เราจะให้มันโหลดไฟล์ index.html ที่ build แล้วเสมอ
  win.loadFile(path.join(__dirname, '../dist/index.html'));
}

app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});