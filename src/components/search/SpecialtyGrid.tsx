import type { CSSProperties } from 'react'
import { AnatomyIcon } from '@/components/anatomy/AnatomyIcon'
import { useReferenceData } from '@/data/context'
import type { AnatomicalItem } from '@/domain/reference'
import { cn } from '@/lib/cn'

interface Props {
  selected?: string | null
  onSelect: (item: AnatomicalItem) => void
  className?: string
}

/** Grade anatômica: 4 colunas no desktop, 3 no tablet, 2 no celular estreito. */
export function SpecialtyGrid({ selected, onSelect, className }: Props) {
  const ref = useReferenceData()
  return (
    <ul className={cn('grid grid-cols-2 gap-2.5 min-[420px]:grid-cols-3 md:grid-cols-4 md:gap-3', className)} aria-label="Especialidades por área do corpo">
      {ref.anatomical.map((a) => {
        const isSel = selected === a.slug
        const primary = ref.specialtyById.get(a.specialtyIds[0])
        const sub = primary && primary.name !== a.label ? primary.name : null
        return (
          <li key={a.slug}>
            <button
              type="button"
              aria-pressed={isSel}
              onClick={() => onSelect(a)}
              style={isSel ? ({ '--pp-icon-fill': 'rgb(169 210 245 / 0.95)' } as CSSProperties) : undefined}
              className={cn(
                'group flex h-full w-full items-center gap-3 rounded-2xl border px-3 py-3 text-left transition-[background,border,box-shadow,transform] duration-150 sm:px-4 sm:py-3.5',
                isSel
                  ? 'border-baby-500 bg-baby-200/70 shadow-[0_0_0_3px_rgb(169_210_245/0.45)]'
                  : 'border-line bg-white hover:-translate-y-px hover:border-baby-400 hover:bg-baby-50 hover:shadow-soft',
              )}
            >
              <span
                className={cn(
                  'grid size-12 shrink-0 place-items-center rounded-xl transition-colors sm:size-14',
                  isSel ? 'bg-white text-navy-800' : 'bg-baby-100/80 text-navy-700 group-hover:bg-baby-100',
                )}
              >
                <AnatomyIcon name={a.icon_key} className="size-9 sm:size-10" />
              </span>
              <span className="min-w-0">
                <span className="block text-[14px] font-semibold leading-tight text-navy-900 sm:text-[15px]">{a.label}</span>
                {sub ? <span className="mt-0.5 block truncate text-[11.5px] leading-tight text-navy-400">{sub}</span> : null}
              </span>
            </button>
          </li>
        )
      })}
    </ul>
  )
}
