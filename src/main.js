const { app } = require('electron');
const { createMainWindow } = require('./window');
const CONFIG = require('./config');

let mainWindow;

/**
 * Initializes the application.
 *
 * No third-party connectivity probe is performed here. A machine can have a
 * perfectly valid Internet connection while a specific probe host is blocked,
 * filtered, unavailable or unable to resolve. The actual Mistral page is the
 * authoritative connectivity test for MistralDesk.
 */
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

/**
 * Handles application shutdown according to the current platform.
 */
function handleWindowClose() {
    if (process.platform !== 'darwin') {
        app.quit();
    }
}

/**
 * Handles the macOS activate event.
 */
function handleActivate() {
    if (!mainWindow) {
        mainWindow = createMainWindow();
    }
}

initializeApp();
