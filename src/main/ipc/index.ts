import { ipcMain } from 'electron'
import { registry } from '../extensions/registry'

export function setupIpcHandlers() {
  ipcMain.handle('ping', () => 'pong')

  ipcMain.handle('browse:popular', async (_, { sourceId, page }) => {
    try {
      const ext = registry.get(sourceId)
      if (!ext) throw new Error(`Extension ${sourceId} not found`)
      return await ext.getPopular(page)
    } catch (error) {
      console.error(`Error in browse:popular for ${sourceId}:`, error)
      throw error
    }
  })

  ipcMain.handle('browse:search', async (_, { sourceId, query, page }) => {
    try {
      const ext = registry.get(sourceId)
      if (!ext) throw new Error(`Extension ${sourceId} not found`)
      return await ext.search(query, page)
    } catch (error) {
      console.error(`Error in browse:search for ${sourceId}:`, error)
      throw error
    }
  })

  ipcMain.handle('browse:latest', async (_, { sourceId, page }) => {
    try {
      const ext = registry.get(sourceId)
      if (!ext) throw new Error(`Extension ${sourceId} not found`)
      return await ext.getLatestUpdates(page)
    } catch (error) {
      console.error(`Error in browse:latest for ${sourceId}:`, error)
      throw error
    }
  })

  ipcMain.handle('browse:mangaDetail', async (_, { sourceId, mangaId }) => {
    try {
      const ext = registry.get(sourceId)
      if (!ext) throw new Error(`Extension ${sourceId} not found`)
      return await ext.getMangaDetails(mangaId)
    } catch (error) {
      console.error(`Error in browse:mangaDetail for ${sourceId}:`, error)
      throw error
    }
  })

  ipcMain.handle('chapters:get', async (_, { sourceId, mangaId }) => {
    try {
      const ext = registry.get(sourceId)
      if (!ext) throw new Error(`Extension ${sourceId} not found`)
      return await ext.getChapters(mangaId)
    } catch (error) {
      console.error(`Error in chapters:get for ${sourceId}:`, error)
      throw error
    }
  })

  ipcMain.handle('chapters:getPages', async (_, { sourceId, chapterId }) => {
    try {
      const ext = registry.get(sourceId)
      if (!ext) throw new Error(`Extension ${sourceId} not found`)
      return await ext.getPages(chapterId)
    } catch (error) {
      console.error(`Error in chapters:getPages for ${sourceId}:`, error)
      throw error
    }
  })
}
