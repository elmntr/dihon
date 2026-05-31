export interface Manga {
  id: string
  title: string
  cover: string
  description?: string
  author?: string
  status?: string
  genres?: string[]
  sourceId: string
}

export interface Chapter {
  id: string
  mangaId: string
  sourceId: string
  title: string
  number: number
  volume?: number
  uploadedAt?: number
}

export interface Page {
  index: number
  url: string
}

export interface SearchResult {
  manga: Manga[]
  total?: number
  hasNextPage: boolean
}

export interface MangaExtension {
  readonly id: string
  readonly name: string
  readonly baseUrl: string
  search(query: string, page?: number): Promise<SearchResult>
  getLatestUpdates(page?: number): Promise<SearchResult>
  getPopular(page?: number): Promise<SearchResult>
  getMangaDetails(mangaId: string): Promise<Manga>
  getChapters(mangaId: string): Promise<Chapter[]>
  getPages(chapterId: string): Promise<Page[]>
}
