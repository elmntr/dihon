# Dihon Phase 2: Extension System Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implement the extension loading registry and the first functional extension (MangaDex).

**Architecture:** The `ExtensionRegistry` in the main process manages loaded extensions. It uses dynamic `import()` to load bundled extensions. The `MangaDex` extension uses the official MangaDex API.

**Tech Stack:** Electron, TypeScript, Axios.

---

### Task 1: Extension Registry (Main Process)

**Files:**
- Create: `src/main/extensions/registry.ts`
- Create: `src/main/extensions/loader.ts`
- Modify: `src/main/index.ts`

- [ ] **Step 1: Create the Registry to hold loaded extensions**

```typescript
// src/main/extensions/registry.ts
import { MangaExtension } from '../../renderer/src/types/extension'

class ExtensionRegistry {
  private extensions = new Map<string, MangaExtension>()

  register(ext: MangaExtension) {
    this.extensions.set(ext.id, ext)
    console.log(`Extension registered: ${ext.name} (${ext.id})`)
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

- [ ] **Step 2: Create the Loader to initialize extensions**

```typescript
// src/main/extensions/loader.ts
import { registry } from './registry'

export async function loadBuiltinExtensions() {
  try {
    // For the POC, we'll manually import the MangaDex extension
    const MangaDex = await import('../../../extensions/mangadex/index')
    registry.register(MangaDex.default)
  } catch (error) {
    console.error('Failed to load builtin extensions:', error)
  }
}
```

- [ ] **Step 3: Initialize extensions in main entry point**

```typescript
// src/main/index.ts
// Add import:
import { loadBuiltinExtensions } from './extensions/loader'

// Inside app.whenReady().then(...)
await loadBuiltinExtensions()
```

- [ ] **Step 4: Commit**

```bash
git add src/main/extensions/ src/main/index.ts
git commit -m "feat: implement extension registry and loader"
```

---

### Task 2: MangaDex Extension (POC)

**Files:**
- Create: `extensions/mangadex/index.ts`

- [ ] **Step 1: Implement basic MangaDex extension**

```typescript
// extensions/mangadex/index.ts
import axios from 'axios'
import { MangaExtension, Manga, Chapter, Page, SearchResult } from '../../src/renderer/src/types/extension'

const BASE_API = 'https://api.mangadex.org'

const MangaDex: MangaExtension = {
  id: 'mangadex',
  name: 'MangaDex',
  baseUrl: 'https://mangadex.org',

  async search(query, page = 1): Promise<SearchResult> {
    const limit = 20
    const offset = (page - 1) * limit
    const res = await axios.get(`${BASE_API}/manga`, {
      params: {
        title: query,
        limit,
        offset,
        'includes[]': ['cover_art']
      }
    })
    
    return {
      manga: res.data.data.map(parseManga),
      total: res.data.total,
      hasNextPage: res.data.total > offset + limit
    }
  },

  async getLatestUpdates(page = 1): Promise<SearchResult> {
    const limit = 20
    const offset = (page - 1) * limit
    const res = await axios.get(`${BASE_API}/manga`, {
      params: {
        limit,
        offset,
        'order[latestUploadedChapter]': 'desc',
        'includes[]': ['cover_art']
      }
    })
    return {
      manga: res.data.data.map(parseManga),
      total: res.data.total,
      hasNextPage: res.data.total > offset + limit
    }
  },

  async getPopular(page = 1): Promise<SearchResult> {
    const limit = 20
    const offset = (page - 1) * limit
    const res = await axios.get(`${BASE_API}/manga`, {
      params: {
        limit,
        offset,
        'order[followedCount]': 'desc',
        'includes[]': ['cover_art']
      }
    })
    return {
      manga: res.data.data.map(parseManga),
      total: res.data.total,
      hasNextPage: res.data.total > offset + limit
    }
  },

  async getMangaDetails(mangaId): Promise<Manga> {
    const res = await axios.get(`${BASE_API}/manga/${mangaId}`, {
      params: { 'includes[]': ['cover_art', 'author'] }
    })
    return parseManga(res.data.data)
  },

  async getChapters(mangaId): Promise<Chapter[]> {
    const res = await axios.get(`${BASE_API}/manga/${mangaId}/feed`, {
      params: {
        'translatedLanguage[]': ['en'],
        'order[chapter]': 'desc',
        limit: 500
      }
    })
    return res.data.data.map((c: any) => ({
      id: c.id,
      mangaId,
      sourceId: 'mangadex',
      title: c.attributes.title || `Chapter ${c.attributes.chapter}`,
      number: parseFloat(c.attributes.chapter) || 0,
      volume: c.attributes.volume ? parseFloat(c.attributes.volume) : undefined,
      uploadedAt: new Date(c.attributes.publishAt).getTime()
    }))
  },

  async getPages(chapterId): Promise<Page[]> {
    const res = await axios.get(`${BASE_API}/at-home/server/${chapterId}`)
    const base = `${res.data.baseUrl}/data/${res.data.chapter.hash}/`
    return res.data.chapter.data.map((filename: string, index: number) => ({
      index,
      url: base + filename
    }))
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

- [ ] **Step 2: Commit**

```bash
git add extensions/mangadex/index.ts
git commit -m "feat: implement MangaDex extension"
```

---

### Task 3: IPC Bridge for Browse

**Files:**
- Modify: `src/main/ipc/index.ts`

- [ ] **Step 1: Implement browse IPC handlers**

```typescript
// src/main/ipc/index.ts
import { ipcMain } from 'electron'
import { registry } from '../extensions/registry'

export function setupIpcHandlers() {
  ipcMain.handle('browse:popular', async (_, { sourceId, page }) => {
    const ext = registry.get(sourceId)
    if (!ext) throw new Error(`Extension ${sourceId} not found`)
    return await ext.getPopular(page)
  })

  ipcMain.handle('browse:search', async (_, { sourceId, query, page }) => {
    const ext = registry.get(sourceId)
    if (!ext) throw new Error(`Extension ${sourceId} not found`)
    return await ext.search(query, page)
  })

  ipcMain.handle('browse:mangaDetail', async (_, { sourceId, mangaId }) => {
    const ext = registry.get(sourceId)
    if (!ext) throw new Error(`Extension ${sourceId} not found`)
    return await ext.getMangaDetails(mangaId)
  })
  
  ipcMain.handle('chapters:get', async (_, { sourceId, mangaId }) => {
    const ext = registry.get(sourceId)
    if (!ext) throw new Error(`Extension ${sourceId} not found`)
    return await ext.getChapters(mangaId)
  })
}
```

- [ ] **Step 2: Commit**

```bash
git add src/main/ipc/index.ts
git commit -m "feat: implement browse IPC handlers"
```
