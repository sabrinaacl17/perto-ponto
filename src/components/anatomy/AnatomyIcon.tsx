import type { CSSProperties } from 'react'
import { cn } from '@/lib/cn'

// Ícones das especialidades: exatamente os da referência aprovada pela direção criativa
// (imagem enviada em 09/12/2026), recortados sem redesenho em src/assets/especialidades.
// Cada arquivo guarda só a forma (canal alfa); a cor vem do texto (currentColor), por isso o
// ícone segue a paleta da logo e muda de cor com o estado (seleção, foco) sem trocar de arquivo.
const FILES = import.meta.glob<string>('../../assets/especialidades/*.png', { eager: true, import: 'default', query: '?url' })

const URLS: Record<string, string> = Object.fromEntries(
  Object.entries(FILES).map(([path, url]) => [path.replace(/^.*\/(.+)\.png$/, '$1'), url]),
)

export const ANATOMY_ICON_KEYS = Object.keys(URLS)

interface Props {
  name: string
  title?: string
  className?: string
  style?: CSSProperties
}

export function AnatomyIcon({ name, title, className, style }: Props) {
  const url = URLS[name] ?? URLS.estetoscopio
  const mask = `url("${url}") center / contain no-repeat`
  return (
    <span
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      className={cn('inline-block shrink-0 bg-current', className)}
      style={{ WebkitMask: mask, mask, ...style }}
    />
  )
}
