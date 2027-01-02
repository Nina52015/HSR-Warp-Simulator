const { app, BrowserWindow, screen, shell } = require('electron');
const express = require('express');
const path = require('path');

// 固定端口：保证每次启动都是同一个"网站"，数据（设置/抽卡记录）才能保留
const PREFERRED_PORT = 47822;

let server = null;
let win = null;

function buildServer() {
    const ex = express();
    ex.use(express.static(path.join(__dirname, 'static')));
    return ex;
}

function listen(preferredPort) {
    return new Promise((resolve, reject) => {
        const ex = buildServer();
        const attempt = (p, isFallback) => {
            const srv = ex.listen(p, 'localhost');
            srv.once('listening', () => resolve(srv));
            srv.once('error', () => {
                if (isFallback) { reject(new Error('listen failed')); return; }
                try { srv.close(); } catch (e) {}
                attempt(0, true);
            });
        };
        attempt(preferredPort, false);
    });
}

function computeSize() {
    let w = 900, h = 1600;
    try {
        const wa = screen.getPrimaryDisplay().workAreaSize;
        let hh = Math.round(wa.height * 0.92);
        let ww = Math.round(hh * 9 / 16);
        if (ww > wa.width * 0.9) { ww = Math.round(wa.width * 0.9); hh = Math.round(ww * 16 / 9); }
        if (hh > wa.height) { hh = wa.height; ww = Math.round(hh * 9 / 16); }
        if (ww > wa.width) { ww = wa.width; hh = Math.round(ww * 16 / 9); }
        w = Math.max(1, Math.min(ww, wa.width));
        h = Math.max(1, Math.min(hh, wa.height));
    } catch (err) {}
    return { w, h };
}

function createWindow() {
    const size = computeSize();
    win = new BrowserWindow({
        width: size.w, height: size.h,
        minWidth: 240, minHeight: 360,
        center: true, frame: true, resizable: true, maximizable: true, fullscreenable: true,
        show: false,
        title: '星穹铁道跃迁模拟器',
        backgroundColor: '#101014',
        autoHideMenuBar: true,
        webPreferences: { zoomFactor: 1, backgroundThrottling: false }
    });
    win.once('ready-to-show', () => {
        try { win.maximize(); } catch (err) {}
        try { win.show(); } catch (err) {}
        try { win.focus(); } catch (err) {}
    });
    setTimeout(() => {
        try { if (win && !win.isDestroyed() && !win.isVisible()) { try { win.maximize(); } catch (e) {} win.show(); } } catch (err) {}
    }, 4000);
    // External links (donate/share/video) open in the system browser,
    // never replace the simulator page.
    win.webContents.setWindowOpenHandler(({ url }) => {
        if (/^https?:\/\//.test(url) && !url.startsWith('http://localhost')) {
            shell.openExternal(url);
            return { action: 'deny' };
        }
        return { action: 'allow' };
    });
    win.webContents.on('will-navigate', (event, url) => {
        if (/^https?:\/\//.test(url) && !url.startsWith('http://localhost')) {
            event.preventDefault();
            shell.openExternal(url);
        }
    });
    const port = server.address().port;
    win.loadURL('http://localhost:' + port);
    win.on('closed', () => { win = null; });
}

// Single instance: a second launch would fall back to a random port
// and look like a separate save file.
if (!app.requestSingleInstanceLock()) {
    app.quit();
} else {
    app.on('second-instance', () => {
        if (win && !win.isDestroyed()) {
            if (win.isMinimized()) win.restore();
            win.focus();
        }
    });
}

app.on('ready', () => {
    listen(PREFERRED_PORT).then((srv) => {
        server = srv;
        createWindow();
    }).catch(() => {
        try { server = buildServer().listen(0, 'localhost', () => createWindow()); } catch (err) {}
    });
});

app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
app.on('activate', () => { if (win === null) createWindow(); });
