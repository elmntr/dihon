export function cn(...inputs: (string | number | boolean | undefined | null)[]) {
  return inputs.filter(Boolean).join(' ')
}
