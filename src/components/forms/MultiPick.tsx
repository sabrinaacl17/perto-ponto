import { useMemo, useState } from 'react'
import { Search, X } from 'lucide-react'
import { Combobox, type ComboItem } from '@/components/ui/Combobox'
import { matchScore } from '@/lib/text'

interface Props {
  label: string
  options: ComboItem[]
  selected: string[]
  onChange: (keys: string[]) => void
  placeholder?: string
  max?: number
  emptyHint?: string
  /** Conteúdo extra mostrado em cada item escolhido (ex.: campo de RQE). */
  renderSelected?: (item: ComboItem, remove: () => void) => React.ReactNode
}

/** Seleção múltipla com busca por texto e itens escolhidos como chips. */
export function MultiPick({ label, options, selected, onChange, placeholder, max, emptyHint, renderSelected }: Props) {
  const [text, setText] = useState('')
  const byKey = useMemo(() => new Map(options.map((o) => [o.key, o])), [options])
  const items = useMemo(() => {
    const free = options.filter((o) => !selected.includes(o.key))
    if (!text.trim()) return free.slice(0, 8)
    return free
      .map((o) => ({ o, s: Math.max(matchScore(text, o.label), matchScore(text, o.detail ?? '') * 0.5) }))
      .filter((x) => x.s > 0)
      .sort((a, b) => b.s - a.s)
      .slice(0, 10)
      .map((x) => x.o)
  }, [options, selected, text])
  const full = max != null && selected.length >= max
  const remove = (k: string) => onChange(selected.filter((x) => x !== k))

  return (
    <div className="space-y-2.5">
      {full ? (
        <p className="text-xs text-navy-400">Limite de {max} atingido. Remova um item para trocar.</p>
      ) : (
        <Combobox
          label={label}
          value={text}
          onValueChange={setText}
          items={items}
          onSelect={(i) => {
            onChange([...selected, i.key])
            setText('')
          }}
          placeholder={placeholder}
          leftIcon={<Search className="size-4" />}
          emptyHint={emptyHint ?? 'Nada encontrado.'}
        />
      )}
      {selected.length ? (
        renderSelected ? (
          <ul className="space-y-2">
            {selected.map((k) => {
              const it = byKey.get(k)
              return it ? <li key={k}>{renderSelected(it, () => remove(k))}</li> : null
            })}
          </ul>
        ) : (
          <ul className="flex flex-wrap gap-1.5">
            {selected.map((k) => (
              <li key={k}>
                <span className="inline-flex h-8 items-center gap-1 rounded-full border border-baby-500 bg-baby-200/70 pl-3 pr-1 text-[13px] font-medium text-navy-900">
                  {byKey.get(k)?.label ?? k}
                  <button type="button" onClick={() => remove(k)} className="grid size-6 place-items-center rounded-full hover:bg-baby-300" aria-label={`Remover ${byKey.get(k)?.label ?? ''}`}>
                    <X className="size-3.5" />
                  </button>
                </span>
              </li>
            ))}
          </ul>
        )
      ) : null}
    </div>
  )
}
