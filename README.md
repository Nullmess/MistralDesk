# MistralDesk

Cross-platform Electron desktop client for Mistral.

## Build commands

There are only three build commands:

```bash
npm run build-win
npm run build-lin
npm run build-mac
```

`build-lin` automatically detects the Linux distribution from `/etc/os-release`. There is no distro-specific build command.

| Target | Command | Behavior |
| --- | --- | --- |
| Windows x64 | `npm run build-win` | Builds `Mistral-win32-x64/`. On Linux/macOS, Wine is used automatically. |
| Linux x64 | `npm run build-lin` | Builds `Mistral-linux-x64/` and adapts its diagnostics/runtime launcher to the detected distribution. |
| macOS x64 | `npm run build-mac` | Builds `Mistral-darwin-x64/`. |

## Linux distributions

The same command is used everywhere:

```bash
npm run build-lin
```

The build script detects the host distribution automatically and supports the following families:

- CachyOS / Arch Linux
- Ubuntu / Debian
- CentOS / RHEL / Fedora
- Alpine Linux
- Other compatible glibc-based Linux distributions

The generated Linux launcher also checks the distribution at runtime, so the package keeps the appropriate compatibility behavior if it is copied to another Linux machine.

### Alpine Linux

Alpine uses musl instead of glibc. The official Electron Linux runtime is not a native musl build. The generated launcher detects Alpine automatically and checks for `gcompat` before starting MistralDesk.

Install it when needed:

```bash
doas apk add gcompat
```

Then run:

```bash
./Mistral-linux-x64/mistraldesk
```

On Arch, CachyOS, Ubuntu, Debian, CentOS, RHEL and Fedora, the same launcher starts the Electron application normally.

## Install dependencies

```bash
npm install
```

## Windows build

```bash
npm run build-win
```

When cross-building Windows from Linux or macOS, Wine is required because Electron Packager uses `rcedit` for Windows executable metadata.

The build script automatically handles recent Wine packages that provide `wine` but no separate `wine64` command by creating a temporary local `wine64 -> wine` shim. It does not modify system directories.

After a successful Windows build, the following files are removed automatically, matching the original MistralDesk build behavior:

```text
chrome_100_percent.pak
chrome_200_percent.pak
d3dcompiler_47.dll
libEGL.dll
libGLESv2.dll
LICENSE
LICENSES.chromium.html
snapshot_blob.bin
version
version.dll
vk_swiftshader.dll
vk_swiftshader_icd.json
vulkan-1.dll
```

## Linux build

```bash
npm run build-lin
```

Output:

```text
Mistral-linux-x64/
```

Portable launcher:

```bash
./Mistral-linux-x64/mistraldesk
```

The script prints the detected Linux distribution before packaging.

## macOS build

```bash
npm run build-mac
```

## Diagnostics

```bash
npm run doctor
```

This reports the detected operating system, Linux distribution, architecture, Wine availability and Alpine `gcompat` state when applicable.

## Development

```bash
npm start
```

## Clean generated builds

```bash
npm run clean
```

## Notes

- Project messages, comments and documentation are in English.
- The build logic is implemented in Node.js instead of distro-specific shell commands.
- Linux distribution detection is centralized in `scripts/build.js`.
- Windows cleanup from the original project is preserved.
- Window-local keyboard handling is used for better X11/Wayland portability.
- Icons: `.ico` on Windows, `.png` on Linux and `.icns` on macOS.

## Network behavior

MistralDesk does not use Google or another unrelated website as an Internet connectivity probe. It loads Mistral directly, so a blocked third-party host cannot cause a false "No Internet connection" error.

All secure Mistral subdomains (`https://*.mistral.ai`) are treated as internal navigation. This includes current services such as `chat.mistral.ai`, `auth.mistral.ai` and `api.mistral.ai`, while non-Mistral links continue to open in the system browser.

If the main Mistral page genuinely fails to load, MistralDesk shows the Chromium network error code and lets the user retry with F5.
