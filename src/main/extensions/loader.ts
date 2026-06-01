import { registry } from './registry'

export async function loadBuiltinExtensions(): Promise<void> {
  console.log('Loading builtin extensions...')

  try {
    // For the POC, we'll manually import the MangaDex extension
    const MangaDex = await import('../../../extensions/mangadex/index')
    registry.register(MangaDex.default)
  } catch (error) {
    console.error('Failed to load builtin extensions:', error)
  }

  console.log(`Loaded ${registry.getAll().length} extensions`)
}
