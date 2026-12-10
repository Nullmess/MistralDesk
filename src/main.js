const { app } = require('electron');
const { createMainWindow } = require('./window');
const CONFIG = require('./config');

let mainWindow;

function initializeApp() {
    app.commandLine.appendSwitch('enable-widevine-cdm');
    app.commandLine.appendSwitch('widevine-cdm-path', CONFIG.WIDEVINE_PATH);
    app.commandLine.appendSwitch('widevine-cdm-version', CONFIG.WIDEVINE_VERSION);

    app.whenReady().then(() => {
        mainWindow = createMainWindow();
    });

    app.on('window-all-closed', handleWindowClose);
    app.on('activate', handleActivate);
}

function handleWindowClose() {
    if (process.platform !== 'darwin') {
        app.quit();
    }
}

function handleActivate() {
    if (!mainWindow) {
        mainWindow = createMainWindow();
    }
}

initializeApp();
