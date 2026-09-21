const fs = require('fs');
const { spawnSync } = require('child_process');

function commandExists(command) {
    const result = spawnSync(command, ['--version'], { stdio: 'ignore', shell: false });
    return result.status === 0;
}

function readOsRelease() {
    if (process.platform !== 'linux') {
        return {};
    }

    try {
        const content = fs.readFileSync('/etc/os-release', 'utf8');
        return Object.fromEntries(
            content
                .split(/\r?\n/)
                .filter((line) => line.includes('='))
                .map((line) => {
                    const index = line.indexOf('=');
                    return [line.slice(0, index), line.slice(index + 1).replace(/^['"]|['"]$/g, '')];
                })
        );
    } catch {
        return {};
    }
}

const osRelease = readOsRelease();
const distro = osRelease.PRETTY_NAME || osRelease.NAME || process.platform;
const distroId = `${osRelease.ID || ''} ${osRelease.ID_LIKE || ''}`.toLowerCase();

console.log(`Platform: ${distro}`);
console.log(`Architecture: ${process.arch}`);
console.log(`Node.js: ${process.version}`);
console.log(`npm: ${commandExists('npm') ? 'available' : 'missing'}`);

if (process.platform === 'linux') {
    console.log(`Wine: ${commandExists('wine') ? 'available' : 'not installed'}`);
    console.log(`wine64: ${commandExists('wine64') ? 'available' : 'not exposed (handled automatically when wine is available)'}`);

    if (distroId.includes('alpine')) {
        const hasGcompat = spawnSync('apk', ['info', '-e', 'gcompat'], { stdio: 'ignore' }).status === 0;
        console.log(`Alpine gcompat: ${hasGcompat ? 'installed' : 'missing'}`);

        if (!hasGcompat) {
            console.log('Install for Electron runtime compatibility: doas apk add gcompat');
        }
    }
}

console.log('Supported build targets: Windows, Linux, macOS.');
console.log('Linux target: Arch/CachyOS, Ubuntu/Debian, CentOS/RHEL/Fedora and other compatible glibc distributions.');
console.log('Alpine target: requires a glibc compatibility layer such as gcompat for the official Electron runtime.');
