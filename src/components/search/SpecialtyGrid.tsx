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
    <ul className={cn('grid grid-cols-1 gap-2.5 min-[420px]:grid-cols-2 md:grid-cols-3 md:gap-3 lg:grid-cols-4', className)} aria-label="Especialidades por área do corpo">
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
              className={cn(
                'group flex h-full w-full items-center gap-4 rounded-[22px] border p-3 text-left transition-[background,border,box-shadow,transform] duration-150 sm:p-3.5',
                isSel
                  ? 'border-gold-500 bg-gold-50 shadow-[0_0_0_3px_rgb(209_164_79/0.28)]'
                  : 'border-line bg-white hover:-translate-y-px hover:border-baby-400 hover:shadow-soft',
              )}
            >
              <span
                className={cn(
                  'grid size-14 shrink-0 place-items-center rounded-2xl text-navy-900 transition-colors sm:size-16',
                  isSel ? 'bg-white ring-1 ring-gold-300' : 'bg-baby-100 group-hover:bg-baby-200/70',
                )}
              >
                <AnatomyIcon name={a.icon_key} className="size-10 sm:size-11" />
              </span>
              <span className="min-w-0">
                <span className="block text-[15px] font-medium leading-tight text-navy-900 sm:text-[16px]">{a.label}</span>
                {sub ? <span className="mt-0.5 block truncate text-[11.5px] leading-tight text-navy-400">{sub}</span> : null}
              </span>
            </button>
          </li>
        )
      })}
    </ul>
  )
}
