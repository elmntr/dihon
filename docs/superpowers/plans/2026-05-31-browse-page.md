# Browse Page & Source Sidebar Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implement the Browse page skeleton and a sidebar for selecting manga sources.

**Architecture:** Use `react-router-dom` for navigation. The Browse page will be a layout with a fixed sidebar (`SourceList`) and a main content area.

**Tech Stack:** React, Tailwind CSS, react-router-dom, Lucide React (not used yet but available).

---

### Task 1: Create SourceList Component

**Files:**
- Create: `src/renderer/src/components/browse/SourceList.tsx`

- [ ] **Step 1: Write SourceList component**

```typescript
import { Button } from '../ui/Button'

const SOURCES = [
  { id: 'mangadex', name: 'MangaDex' }
]

export function SourceList({ selectedId, onSelect }: { selectedId: string; onSelect: (id: string) => void }) {
  return (
    <div className="flex flex-col gap-1 w-64 border-r border-zinc-800 p-4 min-h-screen">
      <h2 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-4 px-2">Sources</h2>
      {SOURCES.map(source => (
        <Button
          key={source.id}
          variant={selectedId === source.id ? 'secondary' : 'ghost'}
          className="justify-start px-3"
          onClick={() => onSelect(source.id)}
        >
          {source.name}
        </Button>
      ))}
    </div>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add src/renderer/src/components/browse/SourceList.tsx
git commit -m "feat: add SourceList component"
```

---

### Task 2: Create Browse Page

**Files:**
- Create: `src/renderer/src/pages/Browse.tsx`

- [ ] **Step 1: Write Browse page**

```typescript
import { useState } from 'react'
import { SourceList } from '../components/browse/SourceList'

export default function Browse() {
  const [selectedSource, setSelectedSource] = useState('mangadex')

  return (
    <div className="flex h-full min-h-screen bg-zinc-950 text-zinc-100">
      <SourceList selectedId={selectedSource} onSelect={setSelectedSource} />
      <main className="flex-1 p-6">
        <header className="mb-8">
          <h1 className="text-2xl font-bold">Browse</h1>
          <p className="text-zinc-500 text-sm">Find new manga to read from {selectedSource}</p>
        </header>
        
        {/* Manga Grid will go here in Task 3 */}
        <div className="flex items-center justify-center h-64 text-zinc-600">
          Select a source and start browsing
        </div>
      </main>
    </div>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add src/renderer/src/pages/Browse.tsx
git commit -m "feat: add Browse page"
```

---

### Task 3: Setup Routing in App.tsx

**Files:**
- Modify: `src/renderer/src/App.tsx`

- [ ] **Step 1: Update App.tsx with Routes**

```typescript
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Browse from './pages/Browse'

function App(): React.JSX.Element {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/browse" replace />} />
        <Route path="/browse" element={<Browse />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
```

- [ ] **Step 2: Commit**

```bash
git add src/renderer/src/App.tsx
git commit -m "feat: implement Browse page routing"
```
