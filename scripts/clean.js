const fs = require('fs');
const path = require('path');

const PROJECT_ROOT = path.resolve(__dirname, '..');
const buildDirectoryPattern = /^Mistral-(win32|linux|darwin)-(x64|arm64)$/;

for (const entry of fs.readdirSync(PROJECT_ROOT, { withFileTypes: true })) {
    if (!entry.isDirectory() || !buildDirectoryPattern.test(entry.name)) {
        continue;
    }

    const fullPath = path.join(PROJECT_ROOT, entry.name);
    fs.rmSync(fullPath, { recursive: true, force: true });
    console.log(`Removed: ${entry.name}`);
}
