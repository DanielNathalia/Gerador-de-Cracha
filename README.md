<div align="center">
  <img src="web/assets/apex_badge_banner.svg.svg" alt="Badge Studio Icon" width=100%>
  <h1>Badge Studio</h1>
  <p><i>Local desktop application for creating, customizing, and printing ID badges.</i></p>
  <img src="https://img.shields.io/badge/Go-1.21%2B-1D6FA5?style=for-the-badge&logo=go&logoColor=EBF3FA&labelColor=0F2B46" alt="Go 1.21 or higher">
  <img src="https://img.shields.io/badge/Desktop-webview__go-1D6FA5?style=for-the-badge&labelColor=0F2B46" alt="Desktop application with webview_go">
  <img src="https://img.shields.io/badge/Data-Local-1D6FA5?style=for-the-badge&labelColor=0F2B46" alt="Local data">
  <br><br>
  <a href="./README.md">🇧🇷 Ler em Português</a>
</div>

Badge Studio was designed to streamline daily badge creation and printing. It does not include user accounts, team management, or a centralized employee directory.

> The Grupo Horizonte images and branding included with the project are demo examples. They are not a mandatory identity: customize the badge with your organization's colors, logo, and back-side design.

## Table of Contents

- [Features](#features)
- [Privacy and Storage](#privacy-and-storage)
- [Download and Run on Linux](#download-and-run-on-linux)
- [Build the Application](#build-the-application)
- [Project Structure](#project-structure)
- [Technologies](#technologies)

## Features

- Create badges individually or import a CSV list with column mapping.
- Customize colors, typography, organization name and logo, orientation, and visible fields.
- Add up to two extra fields and choose between visual styles.
- Customize the back side with text or your own image. Optional demo artwork is also included.
- Preview the front and back, organize a temporary print queue, and print on A4 paper or save as PDF through the print dialog.

Import supports CSV. XLSX files are not supported in this version.

## Privacy and Storage

The application has no login, accounts, employee database, synchronization, or data transmission to any remote service. Personal details and the print queue remain in memory during the session and are discarded when the application is closed. The CSV file is read locally.

Visual preferences and saved templates are stored in the browser's local storage on this device. They may include colors, the logo, and the back-side image, but they do not include personal data from badges added to the queue.

## Download and Run on Linux

This project provides the source code. The `.exe` file is intended for Windows; on Linux, compile a native version by following the instructions below. There is no pre-compiled Linux package available yet.

### 1. Download the source code

You can clone the repository via the terminal:

```bash
git clone https://github.com/DanielNathalia/Gerador-de-Cracha.git
cd Gerador-de-Cracha
```

Or open the [GitHub repository](https://github.com/DanielNathalia/Gerador-de-Cracha), select **Code → Download ZIP**, extract the archive, and open a terminal inside the extracted folder.

### 2. Install prerequisites

Go 1.21 or higher is required. Check your installed version with `go version`. If needed, download Go for Linux from the official [go.dev/dl](https://go.dev/dl/) page and follow the [official installation guide](https://go.dev/doc/install).

On Ubuntu 22.04 (Jammy), install the native libraries used by the application window:

```bash
sudo apt update
sudo apt install -y git build-essential pkg-config libgtk-3-dev libwebkit2gtk-4.0-dev
```

The project uses `webview_go`, which requires the `gtk+-3.0` and `webkit2gtk-4.0` libraries on Linux. You can verify that they are available before running:

```bash
pkg-config --modversion gtk+-3.0 webkit2gtk-4.0
```

### 3. Open the application

In the project folder, run:

```bash
go run .
```

Go downloads the module dependencies on the first run. The application opens a local desktop window.

### Ubuntu 24.04 Compatibility

Ubuntu 24.04 ships with WebKitGTK 4.1, whereas the current version of `webview_go` used by this project requires WebKitGTK 4.0. Therefore, installing only `libwebkit2gtk-4.1-dev` does not satisfy this dependency. To compile on Ubuntu 24.04, you will need to update or adapt the project's `webview_go` integration.

Package availability may vary across other Linux distributions. Check the GTK and WebKitGTK package names required by your system.

## Build the Application

Run it with:

```bash
./gerador-crachas
```

This command builds a binary for the Linux distribution and architecture where it is compiled; it does not create a Windows `.exe`.

## Project Structure

| Path | Contents |
| --- | --- |
| `main.go` | Desktop window and local server serving the interface at `127.0.0.1`. |
| `web/` | HTML, CSS, and JavaScript interface. |
| `web/assets/examples/` | Optional demo images. |
| `scripts/` | Helper utilities for assets; not required to use the application. |
| `go.mod` and `go.sum` | Go version and project dependencies. |

## Technologies

- Go 1.21 or higher and `webview_go` for the desktop application.
- HTML, CSS, and JavaScript for the interface.
- Local CSV for batch import.
