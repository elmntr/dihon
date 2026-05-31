# Manga Reader Desktop App — Comprehensive Spec
> Electron + React + TypeScript | Mihon-inspired | Extension-based

---

## 1. Project Overview

A **desktop manga reader** built with Electron, React, and TypeScript. The app mimics Mihon's core experience:
- Extension-based source system (community or self-built)
- Personal manga library with reading progress
- Clean, fast reader UI
- Cross-platform (Windows, macOS, Linux)

---

## 2. Tech Stack

| Layer | Technology | Why |
|---|---|---|
| Desktop shell | **Electron** | Cross-platform, mature, JS-native |
| UI framework | **React 18** | Component model, huge ecosystem |
| Language | **TypeScript** | Type safety across renderer + main |
| Styling | **Tailwind CSS** | Fast, utility-first |
| State management | **Zustand** | Lightweight, no boilerplate |
| Local DB | **SQLite (better-sqlite3)** | Fast, embedded, no server needed |
| Extension runtime | **Node.js VM / isolated-vm** | Sandboxed extension execution |
| HTTP client | **axios / got** | Fetching from manga sources |
| Packaging | **electron-builder** | Cross-platform builds |
| Build tool | **Vite + electron-vite** | Fast dev experience |

---

## 3. Folder Structure

```
manga-reader/
├── electron/                    # Main process (Node.js)
│   ├── main.ts                  # App entry point
│   ├── preload.ts               # Bridge between main & renderer
│   ├── ipc/                     # IPC handlers
│   │   ├── library.ts
│   │   ├── extensions.ts
│   │   ├── reader.ts
│   │   └── settings.ts
│   ├── db/                      # SQLite layer
│   │   ├── index.ts
│   │   ├── migrations/
│   │   └── queries/
│   ├── extensions/              # Extension loader & runtime
│   │   ├── loader.ts
│   │   ├── sandbox.ts
│   │   └── registry.ts
│   └── utils/
│       ├── http.ts              # Shared HTTP client
│       └── cache.ts             # Image/response caching
│
├── src/                         # Renderer process (React)
│   ├── main.tsx
│   ├── App.tsx
│   ├── pages/
│   │   ├── Home.tsx             # Library view
│   │   ├── Browse.tsx           # Browse sources
│   │   ├── Reader.tsx           # Manga reader
│   │   ├── MangaDetail.tsx      # Manga info + chapter list
│   │   ├── Extensions.tsx       # Manage extensions
│   │   └── Settings.tsx
│   ├── components/
│   │   ├── library/
│   │   │   ├── MangaGrid.tsx
│   │   │   ├── MangaCard.tsx
│   │   │   └── FilterBar.tsx
│   │   ├── reader/
│   │   │   ├── PageViewer.tsx
│   │   │   ├── ReaderControls.tsx
│   │   │   └── ChapterNav.tsx
│   │   ├── browse/
│   │   │   ├── SourceList.tsx
│   │   │   └── SearchResults.tsx
│   │   └── ui/                  # Shared UI primitives
│   │       ├── Button.tsx
│   │       ├── Modal.tsx
│   │       └── Spinner.tsx
│   ├── store/                   # Zustand stores
│   │   ├── libraryStore.ts
│   │   ├── readerStore.ts
│   │   └── settingsStore.ts
│   ├── hooks/
│   │   ├── useExtension.ts
│   │   ├── useReader.ts
│   │   └── useLibrary.ts
│   └── types/
│       ├── manga.ts
│       ├── extension.ts
│       └── reader.ts
│
├── extensions/                  # Built-in / bundled extensions
│   └── mangadex/
│       ├── index.ts
│       └── manifest.json
│
├── electron.vite.config.ts
├── package.json
├── tsconfig.json
└── tailwind.config.ts
```

---

## 4. Extension System (Core Feature)

### 4.1 Extension Manifest

Every extension has a `manifest.json`:

```json
{
  "id": "mangadex",
  "name": "MangaDex",
  "version": "1.0.0",
  "description": "The largest manga database",
  "baseUrl": "https://mangadex.org",
  "language": "en",
  "icon": "icon.png",
  "nsfw": false
}
```

### 4.2 Extension Interface

All extensions **must** implement this TypeScript interface:

```typescript
// types/extension.ts

export interface Manga {
  id: string
  title: string
  cover: string
  description?: string
  author?: string
  status?: 'ongoing' | 'completed' | 'hiatus' | 'cancelled'
  genres?: string[]
  sourceId: string
}

export interface Chapter {
  id: string
  mangaId: string
  title: string
  number: number
  volume?: number
  uploadedAt?: Date
  scanlationGroup?: string
}

export interface Page {
  index: number
  url: string
}

export interface SearchResult {
  manga: Manga[]
  hasNextPage: boolean
}

export interface MangaExtension {
  // Metadata
  readonly id: string
  readonly name: string
  readonly baseUrl: string

  // Core methods
  search(query: string, page?: number): Promise<SearchResult>
  getLatestUpdates(page?: number): Promise<SearchResult>
  getPopular(page?: number): Promise<SearchResult>
  getMangaDetails(mangaId: string): Promise<Manga>
  getChapters(mangaId: string): Promise<Chapter[]>
  getPages(chapterId: string): Promise<Page[]>

  // Optional
  getFilters?(): Promise<Filter[]>
  searchWithFilters?(filters: FilterValues, page?: number): Promise<SearchResult>
}
```

### 4.3 Example Extension — MangaDex

```typescript
// extensions/mangadex/index.ts
import type { MangaExtension, Manga, Chapter, Page, SearchResult } from '../../src/types/extension'

const BASE = 'https://api.mangadex.org'

const MangaDex: MangaExtension = {
  id: 'mangadex',
  name: 'MangaDex',
  baseUrl: 'https://mangadex.org',

  async search(query, page = 1): Promise<SearchResult> {
    const limit = 20
    const offset = (page - 1) * limit
    const res = await fetch(
      `${BASE}/manga?title=${encodeURIComponent(query)}&limit=${limit}&offset=${offset}&includes[]=cover_art`
    )
    const json = await res.json()
    return {
      manga: json.data.map(parseManga),
      hasNextPage: json.total > offset + limit
    }
  },

  async getMangaDetails(mangaId): Promise<Manga> {
    const res = await fetch(`${BASE}/manga/${mangaId}?includes[]=cover_art&includes[]=author`)
    const json = await res.json()
    return parseManga(json.data)
  },

  async getChapters(mangaId): Promise<Chapter[]> {
    const res = await fetch(
      `${BASE}/manga/${mangaId}/feed?translatedLanguage[]=en&order[chapter]=desc&limit=500`
    )
    const json = await res.json()
    return json.data.map((c: any) => ({
      id: c.id,
      mangaId,
      title: c.attributes.title || `Chapter ${c.attributes.chapter}`,
      number: parseFloat(c.attributes.chapter) || 0,
      volume: c.attributes.volume ? parseFloat(c.attributes.volume) : undefined,
      uploadedAt: new Date(c.attributes.publishAt),
    }))
  },

  async getPages(chapterId): Promise<Page[]> {
    const res = await fetch(`${BASE}/at-home/server/${chapterId}`)
    const json = await res.json()
    const base = `${json.baseUrl}/data/${json.chapter.hash}/`
    return json.chapter.data.map((filename: string, index: number) => ({
      index,
      url: base + filename
    }))
  },

  async getPopular(page = 1): Promise<SearchResult> {
    const limit = 20
    const offset = (page - 1) * limit
    const res = await fetch(
      `${BASE}/manga?order[followedCount]=desc&limit=${limit}&offset=${offset}&includes[]=cover_art`
    )
    const json = await res.json()
    return {
      manga: json.data.map(parseManga),
      hasNextPage: json.total > offset + limit
    }
  },

  async getLatestUpdates(page = 1): Promise<SearchResult> {
    const limit = 20
    const offset = (page - 1) * limit
    const res = await fetch(
      `${BASE}/manga?order[latestUploadedChapter]=desc&limit=${limit}&offset=${offset}&includes[]=cover_art`
    )
    const json = await res.json()
    return {
      manga: json.data.map(parseManga),
      hasNextPage: json.total > offset + limit
    }
  }
}

function parseManga(data: any): Manga {
  const cover = data.relationships?.find((r: any) => r.type === 'cover_art')
  const coverUrl = cover
    ? `https://uploads.mangadex.org/covers/${data.id}/${cover.attributes.fileName}.512.jpg`
    : ''
  return {
    id: data.id,
    title: data.attributes.title?.en || Object.values(data.attributes.title)[0] || 'Unknown',
    cover: coverUrl,
    description: data.attributes.description?.en || '',
    status: data.attributes.status,
    genres: data.attributes.tags?.map((t: any) => t.attributes.name?.en).filter(Boolean),
    sourceId: 'mangadex'
  }
}

export default MangaDex
```

### 4.4 Extension Loader (Main Process)

```typescript
// electron/extensions/loader.ts
import path from 'path'
import fs from 'fs'
import { MangaExtension } from '../../src/types/extension'

const EXTENSION_DIR = path.join(app.getPath('userData'), 'extensions')

export class ExtensionRegistry {
  private extensions = new Map<string, MangaExtension>()

  async loadAll() {
    // Load built-in extensions
    const builtins = ['mangadex'] // add more as built
    for (const id of builtins) {
      const ext = await import(`../../extensions/${id}/index`)
      this.register(ext.default)
    }

    // Load user-installed extensions
    if (fs.existsSync(EXTENSION_DIR)) {
      const dirs = fs.readdirSync(EXTENSION_DIR)
      for (const dir of dirs) {
        try {
          const extPath = path.join(EXTENSION_DIR, dir, 'index.js')
          if (fs.existsSync(extPath)) {
            const ext = require(extPath)
            this.register(ext.default)
          }
        } catch (e) {
          console.error(`Failed to load extension: ${dir}`, e)
        }
      }
    }
  }

  register(ext: MangaExtension) {
    this.extensions.set(ext.id, ext)
    console.log(`Extension loaded: ${ext.name}`)
  }

  get(id: string): MangaExtension | undefined {
    return this.extensions.get(id)
  }

  getAll(): MangaExtension[] {
    return Array.from(this.extensions.values())
  }
}

export const registry = new ExtensionRegistry()
```

---

## 5. Database Schema (SQLite)

```sql
-- Manga saved to library
CREATE TABLE manga (
  id TEXT PRIMARY KEY,
  source_id TEXT NOT NULL,
  title TEXT NOT NULL,
  cover TEXT,
  description TEXT,
  author TEXT,
  status TEXT,
  genres TEXT,           -- JSON array stored as string
  in_library INTEGER DEFAULT 0,
  added_at INTEGER,
  last_read_at INTEGER,
  UNIQUE(id, source_id)
);

-- All chapters (cached when manga is opened)
CREATE TABLE chapters (
  id TEXT PRIMARY KEY,
  manga_id TEXT NOT NULL,
  source_id TEXT NOT NULL,
  title TEXT,
  number REAL,
  volume REAL,
  uploaded_at INTEGER,
  FOREIGN KEY (manga_id) REFERENCES manga(id)
);

-- Track reading progress per chapter
CREATE TABLE reading_progress (
  chapter_id TEXT PRIMARY KEY,
  manga_id TEXT NOT NULL,
  page INTEGER DEFAULT 0,
  total_pages INTEGER,
  completed INTEGER DEFAULT 0,
  last_read_at INTEGER,
  FOREIGN KEY (chapter_id) REFERENCES chapters(id)
);

-- Extension metadata cache
CREATE TABLE extension_cache (
  key TEXT PRIMARY KEY,
  value TEXT,
  expires_at INTEGER
);

-- App settings
CREATE TABLE settings (
  key TEXT PRIMARY KEY,
  value TEXT
);
```

---

## 6. IPC Bridge

Communication between Electron's main process and the React renderer goes through IPC channels.

### Channel Definitions

```typescript
// types/ipc.ts

export type IpcChannels = {
  // Library
  'library:getAll': { input: void; output: Manga[] }
  'library:add': { input: { mangaId: string; sourceId: string }; output: void }
  'library:remove': { input: string; output: void }

  // Browse
  'browse:search': { input: { sourceId: string; query: string; page?: number }; output: SearchResult }
  'browse:popular': { input: { sourceId: string; page?: number }; output: SearchResult }
  'browse:latest': { input: { sourceId: string; page?: number }; output: SearchResult }
  'browse:mangaDetail': { input: { sourceId: string; mangaId: string }; output: Manga }

  // Chapters
  'chapters:get': { input: { sourceId: string; mangaId: string }; output: Chapter[] }
  'chapters:getPages': { input: { sourceId: string; chapterId: string }; output: Page[] }

  // Progress
  'progress:get': { input: string; output: ReadingProgress | null }
  'progress:save': { input: ReadingProgress; output: void }

  // Extensions
  'extensions:list': { input: void; output: ExtensionInfo[] }
  'extensions:install': { input: string; output: void }   // path to .js file
  'extensions:remove': { input: string; output: void }

  // Settings
  'settings:get': { input: string; output: string | null }
  'settings:set': { input: { key: string; value: string }; output: void }
}
```

### Preload Script

```typescript
// electron/preload.ts
import { contextBridge, ipcRenderer } from 'electron'

contextBridge.exposeInMainWorld('api', {
  invoke: (channel: string, data?: any) => ipcRenderer.invoke(channel, data),
  on: (channel: string, cb: Function) =>
    ipcRenderer.on(channel, (_event, ...args) => cb(...args)),
  off: (channel: string, cb: Function) =>
    ipcRenderer.removeListener(channel, cb as any)
})
```

### Usage in React

```typescript
// hooks/useExtension.ts
const api = (window as any).api

export function useSearch(sourceId: string) {
  const [results, setResults] = useState<Manga[]>([])
  const [loading, setLoading] = useState(false)

  const search = async (query: string) => {
    setLoading(true)
    const res = await api.invoke('browse:search', { sourceId, query })
    setResults(res.manga)
    setLoading(false)
  }

  return { results, loading, search }
}
```

---

## 7. Reader Modes

The reader should support multiple modes (stored in settings):

| Mode | Description |
|---|---|
| `paged-ltr` | Single page, left-to-right (Western comics) |
| `paged-rtl` | Single page, right-to-left (Manga default) |
| `paged-double` | Two pages side by side |
| `webtoon` | Continuous vertical scroll (manhwa) |
| `webtoon-gapped` | Vertical scroll with gaps between pages |

```typescript
// store/readerStore.ts
import { create } from 'zustand'
import { persist } from 'zustand/middleware'

type ReadingMode = 'paged-rtl' | 'paged-ltr' | 'paged-double' | 'webtoon' | 'webtoon-gapped'

interface ReaderState {
  mode: ReadingMode
  currentPage: number
  totalPages: number
  zoom: number
  setMode: (mode: ReadingMode) => void
  setPage: (page: number) => void
  setZoom: (zoom: number) => void
}

export const useReaderStore = create<ReaderState>()(
  persist(
    (set) => ({
      mode: 'paged-rtl',
      currentPage: 0,
      totalPages: 0,
      zoom: 1,
      setMode: (mode) => set({ mode }),
      setPage: (currentPage) => set({ currentPage }),
      setZoom: (zoom) => set({ zoom }),
    }),
    { name: 'reader-settings' }
  )
)
```

---

## 8. Key UI Pages

### 8.1 Library (Home)
- Grid of manga cards with cover, title, unread badge
- Filter by: status, genres, source
- Sort by: last read, alphabetical, date added
- Search bar (filters library locally)

### 8.2 Browse
- Sidebar showing all installed extensions
- Tabs: Popular / Latest / Search
- Infinite scroll or pagination
- "Add to Library" button on manga cards

### 8.3 Manga Detail
- Cover + metadata header
- Chapter list (sorted desc by default)
- Mark chapters as read/unread
- "Continue Reading" button (jumps to last unread)
- Download chapter option (save pages locally)

### 8.4 Reader
- Full-screen by default
- Controls appear on tap/hover and hide on inactivity
- Left/right tap zones for page navigation
- Bottom progress bar
- Quick settings overlay (change reading mode, zoom)
- Auto-saves progress on every page turn

### 8.5 Extensions
- List of installed extensions
- Install from file (.js)
- In the future: install from a community extension repo URL
- Enable/disable toggle

### 8.6 Settings
- Reader defaults (mode, zoom, background color)
- Downloads folder
- Cache management
- Appearance (dark/light mode, accent color)
- Library update interval

---

## 9. Image Caching Strategy

Fetching manga pages on-the-fly works but causes re-downloads when navigating back. Cache aggressively:

```typescript
// electron/utils/cache.ts
import path from 'path'
import fs from 'fs'
import { app } from 'electron'
import crypto from 'crypto'

const CACHE_DIR = path.join(app.getPath('userData'), 'image-cache')

export async function getCachedImage(url: string): Promise<string> {
  const hash = crypto.createHash('md5').update(url).digest('hex')
  const ext = path.extname(new URL(url).pathname) || '.jpg'
  const filePath = path.join(CACHE_DIR, `${hash}${ext}`)

  if (fs.existsSync(filePath)) {
    return `file://${filePath}` // serve from disk
  }

  // Download and cache
  const res = await fetch(url)
  const buffer = Buffer.from(await res.arrayBuffer())
  fs.mkdirSync(CACHE_DIR, { recursive: true })
  fs.writeFileSync(filePath, buffer)

  return `file://${filePath}`
}

export function clearCache() {
  fs.rmSync(CACHE_DIR, { recursive: true, force: true })
}

export function getCacheSize(): number {
  // Walk directory and sum file sizes
  let total = 0
  for (const file of fs.readdirSync(CACHE_DIR)) {
    total += fs.statSync(path.join(CACHE_DIR, file)).size
  }
  return total
}
```

---

## 10. Build & Dev Setup

### Initial Setup

```bash
# Create project with electron-vite
npm create @quick-start/electron manga-reader -- --template react-ts
cd manga-reader

# Install dependencies
npm install zustand better-sqlite3 axios
npm install -D tailwindcss @types/better-sqlite3

# Init Tailwind
npx tailwindcss init
```

### Dev Commands

```bash
npm run dev          # Start Electron in dev mode (hot reload)
npm run build        # Build for production
npm run dist         # Package with electron-builder
```

### electron-builder Config (package.json)

```json
{
  "build": {
    "appId": "com.yourname.mangareader",
    "productName": "MangaReader",
    "directories": { "output": "release" },
    "win": { "target": "nsis" },
    "mac": { "target": "dmg" },
    "linux": { "target": "AppImage" },
    "extraResources": [
      { "from": "extensions/", "to": "extensions/" }
    ]
  }
}
```

---

## 11. Phased Roadmap

### Phase 1 — Core Shell
- [ ] Electron + React + TypeScript project setup
- [ ] Tailwind + dark theme
- [ ] Basic routing (React Router)
- [ ] SQLite setup with migrations
- [ ] IPC bridge (preload + handlers)

### Phase 2 — Extension System
- [ ] `MangaExtension` interface defined
- [ ] Extension loader in main process
- [ ] MangaDex extension (uses official API)
- [ ] Extension list page in UI

### Phase 3 — Browse & Library
- [ ] Browse page with source selector
- [ ] Popular / Latest / Search tabs
- [ ] Add manga to library
- [ ] Library grid view
- [ ] Manga detail page + chapter list

### Phase 4 — Reader
- [ ] Page viewer component
- [ ] RTL paged mode (default)
- [ ] LTR paged mode
- [ ] Webtoon (vertical scroll) mode
- [ ] Progress auto-save
- [ ] Reader controls overlay

### Phase 5 — Polish
- [ ] Image caching layer
- [ ] Keyboard shortcuts
- [ ] Settings page
- [ ] Download chapters for offline reading
- [ ] Library update notifications
- [ ] Search within library

### Phase 6 — Extension Ecosystem (Advanced)
- [ ] Community extension repository
- [ ] One-click install from URL
- [ ] Extension sandbox (isolate crashes)
- [ ] Extension update checker

---

## 12. Keyboard Shortcuts

| Key | Action |
|---|---|
| `→` / `D` | Next page |
| `←` / `A` | Previous page |
| `↑` / `↓` | Scroll (webtoon mode) |
| `F` | Toggle fullscreen |
| `M` | Open reading mode picker |
| `+` / `-` | Zoom in/out |
| `Esc` | Exit reader |
| `Ctrl+F` | Search library |

---

## 13. Security Considerations

- Extensions run in the **main process** (trusted). For untrusted community extensions, consider running them in a sandboxed renderer or using `isolated-vm`.
- Use **contextIsolation: true** and **nodeIntegration: false** in renderer.
- Validate all extension manifests before loading.
- Set `Content-Security-Policy` headers in the main window.
- For image proxying, route all extension image requests through the main process to avoid exposing the renderer to arbitrary network access.

---

## 14. Recommended Libraries Reference

| Library | npm package | Purpose |
|---|---|---|
| Electron Vite | `electron-vite` | Build tool |
| React Router | `react-router-dom` | Page routing |
| Zustand | `zustand` | State management |
| SQLite | `better-sqlite3` | Local database |
| Tailwind | `tailwindcss` | Styling |
| Axios | `axios` | HTTP requests |
| electron-builder | `electron-builder` | Packaging |
| React Query | `@tanstack/react-query` | Async data fetching + caching |
| Lucide React | `lucide-react` | Icons |
| Framer Motion | `framer-motion` | Animations |

---

*Start with Phase 1 + 2, get a working extension loading a real source, then build the UI around it.*
