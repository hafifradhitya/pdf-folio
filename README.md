# Folio — Fast, Private PDF & Document Studio

**Folio** (`pdF Folio`) is a full-stack, privacy-first PDF and document studio built with **Laravel for Rust (`laravel-rust`)**, **Inertia.js v3**, **React 19**, **TypeScript**, and **Tailwind CSS v4**.

It brings **25+ PDF tools** and a built-in **PDF Reader & Library** into a single distraction-free web workspace—with zero ads, zero watermarks, and automatic **1-hour auto-delete** for uploaded and generated files.

---

## Screenshots & Interface Overview

### 1. Landing Page & Interactive Feature Showcase (`/`)
![Folio Landing Page](docs/screenshots/landing-hero.jpg)

The public landing page introduces Folio's white-and-crimson design system, featuring a responsive navigation bar, an `EN / ID` language switcher, direct **Open Studio** and **PDF Reader** entry points, and an auto-rotating interactive preview (`Studio`, `Convert`, `Compress`, `Merge`, `Redact`, `Sign`, `Reader`) showcasing real Folio Studio screens.

---

### 2. Folio Studio Workspace (`/studio`)
![Folio Studio Workspace](docs/screenshots/studio-workspace.png)

The authenticated three-panel PDF studio workspace:
- **Left Panel (PDF Library)**: Manage uploaded PDFs and images, drag files into tools, or preview them in the built-in Reader.
- **Center Workspace**: Drag-and-drop dropzone (single files or batch folder processing), quick **Omnibar (`⌘K`)** search across all 25+ tools, Popular Tools shortcuts, and Recent Outputs with instant download and delete controls.
- **Right Panel (PDF Processor — All 25 Tools)**: Categorized tool directory covering **Recommended** (*PDF Text Editor, Merge, Split, Rotate, Compare, Compress, Convert, OCR, Redact, PDF Multi Tool*), **Signing**, **Document Security**, **Verification**, and **Document Review** (with responsive drawer & inline support on mobile).

---

### 3. Authentication & Google OAuth (`/register` & `/login`)
![Folio Sign Up Page](docs/screenshots/auth-signup.jpg)

Split-panel Sign Up and Sign In pages aligned with Folio's red-and-white theme, complete with real-time password strength hints, **Remember Me** session support, **Continue with Google (OAuth 2.0)** integration, and an `EN / ID` language toggle.

---

## Key Features

- **25+ PDF Tools**: Merge, Split, Rotate, Compare, Compress, Convert, OCR / Cleanup Scans, Redact, PDF Multi Tool, PDF Text Editor, Sign with Certificate, Timestamp PDF, Add Password, Add Watermark, Sanitize, Flatten, Unlock Forms, Change Permissions, and more.
- **Built-in PDF Reader & Library**: Preview local/uploaded PDFs directly inside the studio.
- **1-Hour Auto-Delete**: Temporary uploads and processed outputs are automatically cleaned up after 1 hour.
- **Authentication & Google OAuth**: Protected `/studio` workspace with email/password registration, session remember-me, and Google OAuth sign-in.
- **Bilingual UI (`EN` / `ID`)**: Instant English and Indonesian switching across marketing pages, auth pages, and the studio.
- **Docker-Ready**: Includes a multi-stage `Dockerfile` and `.dockerignore` for container platforms like Koyeb, Render, or VPS hosting.

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| **Backend Framework** | Rust (Edition 2024) + `laravel-rust` `0.2` |
| **PDF & Image Processing** | `lopdf`, `hayro`, `image`, `zip`, `tokio` |
| **Database & Sessions** | SQLite (via `laravel-rust` / SQLx) |
| **Frontend Framework** | React 19, TypeScript, Inertia.js v3 |
| **Styling & Build Tool** | Tailwind CSS v4 (`@tailwindcss/vite`), Vite Plus (`vp`) |
| **Authentication** | Session Auth + Google OAuth 2.0 |

---

## Running Locally

### Prerequisites
- **Rust** (stable toolchain supporting Edition 2024)
- **Node.js** (`^22.18.0 || ^24.11.0 || >=26.0.0`) & **npm**

### Setup Steps

1. **Clone the repository**
   ```bash
   git clone https://github.com/hafifradhitya/pdf-folio.git
   cd pdf-folio
   ```

2. **Install frontend dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   ```bash
   cp .env.example .env
   ```
   Generate an `APP_KEY` and configure optional Google OAuth credentials in `.env`:
   ```bash
   cargo run -- key:generate
   ```
   ```env
   GOOGLE_CLIENT_ID=your-google-client-id
   GOOGLE_CLIENT_SECRET=your-google-client-secret
   GOOGLE_REDIRECT_URI=http://localhost:8000/auth/google/callback
   ```

4. **Run database migrations**
   ```bash
   cargo run -- migrate
   ```

5. **Start the development server** (runs Rust backend, queue worker, and Vite dev server concurrently)
   ```bash
   npm run dev
   ```
   Then open **http://localhost:8000** in your browser.

---

## Useful Commands

- **Build frontend assets**: `npm run build`
- **Typecheck frontend**: `npm run types:check`
- **Run Rust tests**: `cargo test`
- **Lint Rust**: `cargo clippy --all-targets`

---

## License

This project is open-sourced under the terms specified in [LICENSE.md](LICENSE.md).
