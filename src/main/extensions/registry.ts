import { MangaExtension } from '../../renderer/src/types/extension'

class ExtensionRegistry {
  private extensions: Map<string, MangaExtension> = new Map()

  register(extension: MangaExtension): void {
    if (this.extensions.has(extension.id)) {
      console.warn(`Extension with ID ${extension.id} is already registered. Overwriting.`)
    }
    this.extensions.set(extension.id, extension)
  }

  get(id: string): MangaExtension | undefined {
    return this.extensions.get(id)
  }

  getAll(): MangaExtension[] {
    return Array.from(this.extensions.values())
  }
}

export const registry = new ExtensionRegistry()
