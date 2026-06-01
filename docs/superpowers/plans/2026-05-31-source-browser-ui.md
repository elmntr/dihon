# Dihon Phase 2b: Source Browser UI Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implement the UI for browsing manga sources, allowing users to see popular manga and search for titles.

**Architecture:** Use React Router for navigation, Zustand for global UI state, and React Query for fetching manga data via the IPC bridge.

**Tech Stack:** React, Tailwind CSS, Zustand, React Query, Lucide React.

---

### Task 1: UI Primitives (Button, Spinner, Grid)

**Files:**
- Create: `src/renderer/src/components/ui/Button.tsx`
- Create: `src/renderer/src/components/ui/Spinner.tsx`
- Create: `src/renderer/src/components/library/MangaGrid.tsx`
- Create: `src/renderer/src/components/library/MangaCard.tsx`

- [ ] **Step 1: Create reusable Button component**
- [ ] **Step 2: Create loading Spinner component**
- [ ] **Step 3: Create MangaCard for displaying cover and title**
- [ ] **Step 4: Create MangaGrid for layout**
- [ ] **Step 5: Commit**

---

### Task 2: Browse Page & Source Sidebar

**Files:**
- Create: `src/renderer/src/pages/Browse.tsx`
- Create: `src/renderer/src/components/browse/SourceList.tsx`
- Modify: `src/renderer/src/App.tsx` (to include routes)

- [ ] **Step 1: Create Sidebar to list available sources (MangaDex for now)**
- [ ] **Step 2: Implement Browse page layout with Sidebar and Main content**
- [ ] **Step 3: Setup basic Routing in App.tsx**
- [ ] **Step 4: Commit**

---

### Task 3: Browse Logic (IPC Hooks)

**Files:**
- Create: `src/renderer/src/hooks/useBrowse.ts`
- Create: `src/renderer/src/store/uiStore.ts`

- [ ] **Step 1: Create useBrowse hook to fetch popular/latest/search from IPC**
- [ ] **Step 2: Create UI store to track selected source and view mode**
- [ ] **Step 3: Integrate hook into Browse page**
- [ ] **Step 4: Commit**

---

### Task 4: Search Functionality

**Files:**
- Modify: `src/renderer/src/pages/Browse.tsx`
- Create: `src/renderer/src/components/browse/SearchBar.tsx`

- [ ] **Step 1: Implement SearchBar component**
- [ ] **Step 2: Connect search input to useBrowse hook**
- [ ] **Step 3: Handle search results display**
- [ ] **Step 4: Commit**
