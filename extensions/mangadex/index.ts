import axios from 'axios'
import {
  MangaExtension,
  Manga,
  Chapter,
  Page,
  SearchResult
} from '../../src/renderer/src/types/extension'

const BASE_API = 'https://api.mangadex.org'

const client = axios.create({
  baseURL: BASE_API,
  timeout: 10000 // 10 seconds
})

const MangaDex: MangaExtension = {
  id: 'mangadex',
  name: 'MangaDex',
  baseUrl: 'https://mangadex.org',

  async search(query, page = 1): Promise<SearchResult> {
    const limit = 20
    const offset = (page - 1) * limit
    const res = await client.get('/manga', {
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
    const res = await client.get('/manga', {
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
    const res = await client.get('/manga', {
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
    const res = await client.get(`/manga/${mangaId}`, {
      params: { 'includes[]': ['cover_art', 'author'] }
    })
    return parseManga(res.data.data)
  },

  async getChapters(mangaId): Promise<Chapter[]> {
    const res = await client.get(`/manga/${mangaId}/feed`, {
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
    const res = await client.get(`/at-home/server/${chapterId}`)
    const base = `${res.data.baseUrl}/data/${res.data.chapter.hash}/`
    return res.data.chapter.data.map((filename: string, index: number) => ({
      index,
      url: base + filename
    }))
  }
}

function parseManga(data: any): Manga {
  const cover = data.relationships?.find((r: any) => r.type === 'cover_art')
  const fileName = cover?.attributes?.fileName
  const coverUrl = fileName
    ? `https://uploads.mangadex.org/covers/${data.id}/${fileName}.512.jpg`
    : ''
  return {
    id: data.id,
    title: data.attributes.title?.en || Object.values(data.attributes.title || {})[0] || 'Unknown',
    cover: coverUrl,
    description: data.attributes.description?.en || '',
    status: data.attributes.status,
    genres:
      data.attributes?.tags?.map((t: any) => t.attributes?.name?.en).filter(Boolean) ?? [],
    sourceId: 'mangadex'
  }
}

export default MangaDex
