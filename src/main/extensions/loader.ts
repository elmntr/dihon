import { registry } from './registry'
import { MangaDex } from '../../../extensions/mangadex/index'

export async function loadBuiltinExtensions(): Promise<void> {
  console.log('Loading builtin extensions...')
  
  // Register MangaDex
  registry.register(MangaDex)
  
  console.log(`Loaded ${registry.getAll().length} extensions`)
}
