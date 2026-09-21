const { BrowserWindow, dialog, session, shell } = require('electron');
const path = require('path');
const CONFIG = require('./config');

function isInternalMistralUrl(rawUrl) {
    try {
        const url = new URL(rawUrl);

        if (url.protocol !== 'https:') {
            return false;
        }

        return url.hostname === 'mistral.ai' || url.hostname.endsWith('.mistral.ai');
    } catch {
        return false;
    }
}

function createMainWindow() {
    const win = new BrowserWindow({
        width: 1270,
        height: 890,
        show: false,
        webPreferences: {
            nodeIntegration: false,
            contextIsolation: true,
            plugins: true,
            webSecurity: true,
            backgroundThrottling: false,
            preload: path.join(__dirname, 'preload.js')
        },
        autoHideMenuBar: true,
        icon: CONFIG.APP_ICON
    });

    configureSession();
    setupShortcuts(win);
    setupExternalLinks(win);
    setupLoadFailureHandling(win);

    win.loadURL(CONFIG.APP_URL);

    win.once('ready-to-show', () => {
        win.show();
    });

    return win;
}

function configureSession() {
    session.defaultSession.webRequest.onBeforeSendHeaders((details, callback) => {
        details.requestHeaders['User-Agent'] = CONFIG.USER_AGENT;
        callback({ cancel: false, requestHeaders: details.requestHeaders });
    });

    session.defaultSession.webRequest.onHeadersReceived((details, callback) => {
        if (details.responseHeaders.widevine) {
            console.log('Widevine detected.');
        }
        callback({ cancel: false, responseHeaders: details.responseHeaders });
    });
}

function setupShortcuts(win) {
    // Window-local shortcuts are more portable than OS-wide global shortcuts,
    // especially on Linux/Wayland desktops.
    win.webContents.on('before-input-event', (event, input) => {
        if (input.type !== 'keyDown') {
            return;
        }

        if (input.key === 'F5') {
            event.preventDefault();
            console.log('F5 pressed -> reloading the page.');
            win.webContents.reload();
            return;
        }

        if (input.control && input.shift && input.key.toLowerCase() === 'i') {
            event.preventDefault();
            console.log('DevTools shortcut blocked.');
        }
    });
}

function setupExternalLinks(win) {
    win.webContents.setWindowOpenHandler(({ url }) => {
        if (isInternalMistralUrl(url)) {
            return { action: 'allow' };
        }

        shell.openExternal(url);
        return { action: 'deny' };
    });

    win.webContents.on('will-navigate', (event, url) => {
        if (isInternalMistralUrl(url)) {
            return;
        }

        event.preventDefault();
        shell.openExternal(url);
    });
}

function setupLoadFailureHandling(win) {
    win.webContents.on(
        'did-fail-load',
        (event, errorCode, errorDescription, validatedURL, isMainFrame) => {
            // ERR_ABORTED (-3) is commonly produced by normal redirects/navigation.
            if (!isMainFrame || errorCode === -3) {
                return;
            }

            console.error(
                `Failed to load ${validatedURL || CONFIG.APP_URL}: ${errorDescription} (${errorCode})`
            );

            if (!win.isVisible()) {
                win.show();
            }

            dialog.showMessageBox(win, {
                type: 'error',
                title: 'Connection error',
                message: 'MistralDesk could not load Mistral.',
                detail: `${errorDescription} (${errorCode})\n\nPress F5 to retry.`,
                buttons: ['OK']
            });
        }
    );
}

module.exports = {
    createMainWindow,
    isInternalMistralUrl
};
