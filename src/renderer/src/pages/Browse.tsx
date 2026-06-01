import { useState } from 'react'
import { SourceList } from '../components/browse/SourceList'

export default function Browse() {
  const [selectedSource, setSelectedSource] = useState('mangadex')

  return (
    <div className="flex h-full min-h-screen bg-zinc-950 text-zinc-100">
      <SourceList selectedId={selectedSource} onSelect={setSelectedSource} />
      <main className="flex-1 p-6">
        <header className="mb-8">
          <h1 className="text-2xl font-bold">Browse</h1>
          <p className="text-zinc-500 text-sm">Find new manga to read from {selectedSource}</p>
        </header>
        
        {/* Manga Grid will go here in Task 3 */}
        <div className="flex items-center justify-center h-64 text-zinc-600">
          Select a source and start browsing
        </div>
      </main>
    </div>
  )
}
