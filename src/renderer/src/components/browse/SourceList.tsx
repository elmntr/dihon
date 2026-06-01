import { Button } from '../ui/Button'

const SOURCES = [
  { id: 'mangadex', name: 'MangaDex' }
]

export function SourceList({ selectedId, onSelect }: { selectedId: string; onSelect: (id: string) => void }) {
  return (
    <div className="flex flex-col gap-1 w-64 border-r border-zinc-800 p-4 min-h-screen">
      <h2 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-4 px-2">Sources</h2>
      {SOURCES.map(source => (
        <Button
          key={source.id}
          variant={selectedId === source.id ? 'secondary' : 'ghost'}
          className="justify-start px-3"
          onClick={() => onSelect(source.id)}
        >
          {source.name}
        </Button>
      ))}
    </div>
  )
}
