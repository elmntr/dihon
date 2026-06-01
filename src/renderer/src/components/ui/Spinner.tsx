import { Loader2 } from 'lucide-react'

export function Spinner({ className }: { className?: string }) {
  return (
    <Loader2 
      className={`animate-spin text-zinc-400 ${className}`} 
      role="status"
      aria-label="Loading"
    />
  )
}
