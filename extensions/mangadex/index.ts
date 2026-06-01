import { MangaExtension, Manga, Chapter, Page, SearchResult } from '../../src/renderer/src/types/extension'

export const MangaDex: MangaExtension = {
  id: 'mangadex',
  name: 'MangaDex',
  baseUrl: 'https://mangadex.org',
  async search(): Promise<SearchResult> { return { manga: [], hasNextPage: false } },
  async getLatestUpdates(): Promise<SearchResult> { return { manga: [], hasNextPage: false } },
  async getPopular(): Promise<SearchResult> { return { manga: [], hasNextPage: false } },
  async getMangaDetails(): Promise<Manga> { throw new Error('Not implemented') },
  async getChapters(): Promise<Chapter[]> { return [] },
  async getPages(): Promise<Page[]> { return [] }
}
