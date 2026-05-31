import { ipcMain } from 'electron'

export function setupIpcHandlers() {
  ipcMain.handle('ping', () => 'pong')
  
  // Future handlers will be registered here
  // ipcMain.handle('browse:popular', async (_, args) => { ... })
}
