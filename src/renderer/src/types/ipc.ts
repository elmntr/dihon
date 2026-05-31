import { Manga, Chapter, Page, SearchResult } from './extension'

export type IpcChannels = {
  'browse:search': { input: { sourceId: string; query: string; page?: number }; output: SearchResult }
  'browse:popular': { input: { sourceId: string; page?: number }; output: SearchResult }
  'browse:latest': { input: { sourceId: string; page?: number }; output: SearchResult }
  'browse:mangaDetail': { input: { sourceId: string; mangaId: string }; output: Manga }
  'chapters:get': { input: { sourceId: string; mangaId: string }; output: Chapter[] }
  'chapters:getPages': { input: { sourceId: string; chapterId: string }; output: Page[] }
}
