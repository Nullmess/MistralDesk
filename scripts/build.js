const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');
const packager = require('electron-packager');

const PROJECT_ROOT = path.resolve(__dirname, '..');
const ELECTRON_VERSION = '26.2.3';
const DEFAULT_ARCH = 'x64';

const WINDOWS_FILES_TO_REMOVE = [
    'chrome_100_percent.pak',
    'chrome_200_percent.pak',
    'd3dcompiler_47.dll',
    'libEGL.dll',
    'libGLESv2.dll',
    'LICENSE',
    'LICENSES.chromium.html',
    'snapshot_blob.bin',
    'version',
    'version.dll',
    'vk_swiftshader.dll',
    'vk_swiftshader_icd.json',
    'vulkan-1.dll'
];

const aliases = {
    win32: 'win32',
    linux: 'linux',
    darwin: 'darwin'
};

const targets = {
    win32: {
        icon: path.join(PROJECT_ROOT, 'assets', 'app-icon.ico')
    },
    linux: {
        icon: path.join(PROJECT_ROOT, 'assets', 'app-icon.png')
    },
    darwin: {
        icon: path.join(PROJECT_ROOT, 'assets', 'app-icon.icns')
    }
};

function hasCommand(command) {
    const result = spawnSync(command, ['--version'], {
        stdio: 'ignore',
        shell: false
    });

    return result.status === 0;
}

function readOsRelease() {
    if (process.platform !== 'linux') {
        return {};
    }

    try {
        const content = fs.readFileSync('/etc/os-release', 'utf8');
        const values = {};

        for (const line of content.split(/\r?\n/)) {
            const separator = line.indexOf('=');
            if (separator === -1) {
                continue;
            }

            const key = line.slice(0, separator);
            const value = line.slice(separator + 1).replace(/^['"]|['"]$/g, '');
            values[key] = value;
        }

        return values;
    } catch {
        return {};
    }
}

function getLinuxDistribution() {
    const osRelease = readOsRelease();
    return {
        id: (osRelease.ID || 'linux').toLowerCase(),
        idLike: (osRelease.ID_LIKE || '').toLowerCase(),
        name: osRelease.PRETTY_NAME || osRelease.NAME || 'Linux'
    };
}

function resolveTarget(value) {
    const normalized = String(value || '').toLowerCase();
    const target = aliases[normalized];

    if (!target) {
        throw new Error(`Unknown platform: ${value}`);
    }

    return target;
}

function getWineInstallHint() {
    if (process.platform !== 'linux') {
        return 'Install Wine and make sure the `wine` command is available in PATH.';
    }

    const distro = getLinuxDistribution();
    const family = `${distro.id} ${distro.idLike}`;

    if (family.includes('cachyos')) {
        return 'CachyOS: sudo cachyos-rate-mirrors && sudo pacman -Syu wine';
    }

    if (family.includes('arch')) {
        return 'Arch Linux: sudo pacman -Syu wine';
    }

    if (family.includes('ubuntu') || family.includes('debian')) {
        return 'Ubuntu/Debian: sudo apt update && sudo apt install wine';
    }

    if (family.includes('centos') || family.includes('rhel') || family.includes('fedora')) {
        return 'CentOS/RHEL/Fedora: sudo dnf install wine';
    }

    if (family.includes('alpine')) {
        return 'Alpine Linux: install Wine from the enabled Alpine repositories before cross-building Windows.';
    }

    return 'Install Wine with your distribution package manager and make sure `wine` is available in PATH.';
}

function prepareWineCompatibility(target) {
    if (target !== 'win32' || process.platform === 'win32') {
        return;
    }

    const hasWine = hasCommand('wine');
    const hasWine64 = hasCommand('wine64');

    if (!hasWine && !hasWine64) {
        throw new Error([
            'Wine is required to build the Windows target from Linux or macOS.',
            getWineInstallHint()
        ].join('\n'));
    }

    // Recent Wine packages may expose only `wine`, while rcedit still looks for `wine64`.
    // Create a temporary local shim instead of modifying /usr/bin or /usr/local/bin.
    if (!hasWine64 && hasWine) {
        const shimDir = path.join(os.tmpdir(), 'mistraldesk-wine-shim');
        const shimPath = path.join(shimDir, 'wine64');

        fs.mkdirSync(shimDir, { recursive: true });
        fs.writeFileSync(shimPath, '#!/bin/sh\nexec wine "$@"\n', { mode: 0o755 });
        fs.chmodSync(shimPath, 0o755);

        process.env.PATH = `${shimDir}${path.delimiter}${process.env.PATH || ''}`;
        console.log('Wine compatibility: temporary wine64 -> wine shim enabled.');
    }
}

function cleanupWindowsBuild(outputPath) {
    let removedCount = 0;

    for (const fileName of WINDOWS_FILES_TO_REMOVE) {
        const filePath = path.join(outputPath, fileName);

        if (!fs.existsSync(filePath)) {
            continue;
        }

        fs.rmSync(filePath, { force: true });
        removedCount += 1;
        console.log(`Removed: ${fileName}`);
    }

    console.log(`Windows cleanup complete: ${removedCount}/${WINDOWS_FILES_TO_REMOVE.length} file(s) removed.`);
}

function createLinuxLauncher(outputPath) {
    const launcherPath = path.join(outputPath, 'mistraldesk');
    const launcher = `#!/bin/sh
set -eu

APP_DIR=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)

if [ -f /etc/alpine-release ]; then
    if ! command -v apk >/dev/null 2>&1 || ! apk info -e gcompat >/dev/null 2>&1; then
        printf '%s\\n' \
            'Alpine Linux detected.' \
            'The official Electron Linux binary is built for glibc-based distributions.' \
            'Install the Alpine compatibility layer first:' \
            '  doas apk add gcompat' \
            '' \
            'If additional desktop libraries are missing, install them with apk or run MistralDesk through a glibc-based container/Flatpak environment.' >&2
        exit 1
    fi
fi

exec "$APP_DIR/Mistral" "$@"
`;

    fs.writeFileSync(launcherPath, launcher, { mode: 0o755 });
    fs.chmodSync(launcherPath, 0o755);
    console.log('Linux launcher created: mistraldesk');
}

function printHostInformation() {
    if (process.platform === 'linux') {
        const distro = getLinuxDistribution();
        console.log(`Linux distribution detected: ${distro.name}`);
        console.log(`Host architecture: ${process.arch}`);

        if (distro.id === 'alpine' || distro.idLike.includes('alpine')) {
            console.log('Linux compatibility mode: Alpine/musl detected; the generated launcher will require gcompat.');
        }

        return;
    }

    console.log(`Host platform: ${process.platform}`);
    console.log(`Host architecture: ${process.arch}`);
}

async function buildTarget(target, arch = DEFAULT_ARCH) {
    const targetConfig = targets[target];

    prepareWineCompatibility(target);

    const options = {
        dir: PROJECT_ROOT,
        name: 'Mistral',
        platform: target,
        arch,
        electronVersion: ELECTRON_VERSION,
        overwrite: true,
        prune: true,
        icon: targetConfig.icon,
        ignore: [
            /^\/\.git($|\/)/,
            /^\/Mistral-(win32|linux|darwin)-(x64|arm64)($|\/)/
        ]
    };

    console.log(`Building MistralDesk -> ${target}/${arch}`);
    const outputPaths = await packager(options);

    for (const outputPath of outputPaths) {
        if (target === 'win32') {
            cleanupWindowsBuild(outputPath);
        } else if (target === 'linux') {
            createLinuxLauncher(outputPath);
        }

        console.log(`Build complete: ${path.relative(PROJECT_ROOT, outputPath) || outputPath}`);
    }
}

async function build() {
    const requestedTarget = process.argv[2] || process.platform;
    const requestedArch = process.argv[3] || DEFAULT_ARCH;

    printHostInformation();

    if (String(requestedTarget).toLowerCase() === 'all') {
        for (const target of ['win32', 'linux', 'darwin']) {
            await buildTarget(target, requestedArch);
        }
        return;
    }

    const target = resolveTarget(requestedTarget);
    await buildTarget(target, requestedArch);
}

if (require.main === module) {
    build().catch((error) => {
        console.error('Build failed:');
        console.error(error && error.stack ? error.stack : error);
        process.exitCode = 1;
    });
}

module.exports = {
    cleanupWindowsBuild,
    createLinuxLauncher,
    getLinuxDistribution,
    hasCommand,
    prepareWineCompatibility,
    resolveTarget
};
