import { Manga } from '../../types/extension'

interface MangaCardProps {
  manga: Manga
  onClick?: () => void
}

export function MangaCard({ manga, onClick }: MangaCardProps) {
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      onClick?.()
    }
  }

  return (
    <div 
      className="group relative flex flex-col gap-2 cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-zinc-400 rounded-md p-1"
      onClick={onClick}
      onKeyDown={handleKeyDown}
      role="button"
      tabIndex={0}
      aria-label={`Open ${manga.title}`}
    >
      <div className="aspect-[2/3] w-full overflow-hidden rounded-md bg-zinc-900 border border-zinc-800 transition-transform group-hover:scale-[1.02]">
        {manga.cover ? (
          <img 
            src={manga.cover} 
            alt={manga.title}
            className="h-full w-full object-cover transition-opacity duration-300"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-zinc-700">
            No Cover
          </div>
        )}
      </div>
      <div className="flex flex-col">
        <h3 className="line-clamp-2 text-sm font-medium leading-snug group-hover:text-zinc-100 text-zinc-300">
          {manga.title}
        </h3>
        {manga.author && (
          <span className="text-xs text-zinc-500 truncate">{manga.author}</span>
        )}
      </div>
    </div>
  )
}
