<p align="center">
    <img src="assets/app-icon.png" width="160" alt="MistralDesk">
</p>

<h1 align="center">
    <strong>MistralDesk</strong>
</h1>

---

<p align="center">
    ✨ Unofficial desktop client for Mistral AI, built with Electron.
</p>

<p align="center">
    <a href="https://github.com/Nullmess/MistralDesk/stargazers">
        <img src="https://img.shields.io/github/stars/Nullmess/MistralDesk?style=flat&logo=github" alt="Stars">
    </a>
    <a href="https://github.com/nullmess/MistralDesk/releases/latest">
        <img src="https://img.shields.io/github/v/release/nullmess/MistralDesk?style=flat&label=release" alt="Release">
    </a>
    <a href="LICENSE">
        <img src="https://img.shields.io/github/license/Nullmess/MistralDesk?style=flat" alt="License">
    </a>
    <img src="https://hits.sh/github.com/Nullmess/MistralDesk.svg?label=views" alt="Views">
</p>

<p align="center">
    <img src="assets/desktop.png" alt="MistralDesk preview" width="900">
</p>

---

## ✨ Features

* Desktop interface for Mistral AI
* Native application experience powered by Electron
* Dedicated window independent from the browser
* Windows, Linux and macOS builds
* Simple local setup with Node.js and npm
* Lightweight open-source desktop wrapper

---

## 🚀 Usage

To use this project, follow the steps below from the project directory.

### 1️⃣ Install dependencies

Install the required dependencies:

```shell
npm install
```

This step is required before running or building the application.

Run MistralDesk directly in development mode:

```shell
npm start
```

### 2️⃣ Build the application

#### Windows

Build the Windows x64 application:

```shell
npm run build-win
```

The generated application is written to:

```text
Mistral-win32-x64/
```

Launch the application with:

```text
Mistral.exe
```

#### Linux

Build the Linux x64 application:

```shell
npm run build-lin
```

The build automatically adapts to the detected Linux distribution.

The generated application is written to:

```text
Mistral-linux-x64/
```

Launch the application with:

```shell
./Mistral-linux-x64/mistraldesk
```

#### macOS

Build the macOS x64 application:

```shell
npm run build-mac
```

The generated application is written to:

```text
Mistral-darwin-x64/
```

Copy the application to `/Applications/`:

```shell
sudo cp -R Mistral-darwin-x64/Mistral.app /Applications/
```

Mistral can then be launched directly from Launchpad.

---

## ⚖️ Disclaimer

MistralDesk is an unofficial open-source desktop client for Mistral AI and is not affiliated with or endorsed by Mistral AI.

---

## 👤 Author

Give a ⭐️ if MistralDesk helped you!

---

## 📄 License

Copyright © 2026 [Nullmess](https://github.com/Nullmess).<br />
This project is licensed under the [MIT License](LICENSE).
