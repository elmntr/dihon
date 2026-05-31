# Design Doc: Dihon - Desktop Manga Reader

## 1. Goal
Build a cross-platform desktop manga reader (Electron + React + TS) with a modular extension system, mimicking the Mihon mobile experience.

## 2. Architecture
- **Main Process (Node.js)**:
  - SQLite (better-sqlite3) for library and progress tracking.
  - Extension Registry & Sandbox (Registry loads .ts/.js extensions).
  - Image Caching (Local persistent cache for page images).
  - IPC Handlers for communication with Renderer.
- **Renderer Process (React)**:
  - Tailwind CSS for layout.
  - Zustand for state (Library, Reader settings).
  - React Router for navigation.
  - Custom Reader Component supporting RTL, LTR, and Webtoon modes.

## 3. Extension System
Extensions must implement the `MangaExtension` interface.
- **MangaDex**: API-based (Official API).
- **Asura Scans**: HTML Scraper-based (Targeting their web structure).
- Extensions will be isolated from the Renderer; the Main process will execute requests to avoid CORS and provide better proxying/caching.

## 4. Initial Task Sequence
1. **Scaffold**: `electron-vite` project in root.
2. **Core System**: IPC Bridge, SQLite setup, and Extension Registry.
3. **First Extension**: MangaDex implementation (Proof of Concept).
4. **UI Skeleton**: Library Grid and Source Browser.

## 5. Security
- `contextIsolation: true`
- `nodeIntegration: false`
- Extension code runs in Main (Initial Phase) with plans for `isolated-vm` in Phase 6.
