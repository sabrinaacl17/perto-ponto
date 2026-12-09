import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { X } from 'lucide-react'
import { cn } from '@/lib/cn'

export interface ComboItem {
  key: string
  label: string
  detail?: string
  badge?: string
  icon?: ReactNode
}

interface ComboboxProps {
  value: string
  onValueChange: (v: string) => void
  items: ComboItem[]
  onSelect: (item: ComboItem) => void
  /** Enter sem sugestão destacada (ex.: buscar endereço). */
  onSubmitText?: (text: string) => void
  placeholder?: string
  label: string
  leftIcon?: ReactNode
  className?: string
  inputClassName?: string
  emptyHint?: ReactNode
  footer?: ReactNode
  size?: 'md' | 'lg'
  autoFocus?: boolean
}

/** Campo com autocompletar acessível (padrão ARIA combobox + listbox). */
export function Combobox({
  value, onValueChange, items, onSelect, onSubmitText, placeholder, label, leftIcon, className,
  inputClassName, emptyHint, footer, size = 'md', autoFocus,
}: ComboboxProps) {
  const id = useId()
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(-1)
  const wrap = useRef<HTMLDivElement>(null)
  const input = useRef<HTMLInputElement>(null)

  useEffect(() => setActive(items.length ? 0 : -1), [items])

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (wrap.current && !wrap.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', onDoc)
    return () => document.removeEventListener('mousedown', onDoc)
  }, [])

  const choose = (item: ComboItem) => {
    onSelect(item)
    setOpen(false)
  }

  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setOpen(true)
      setActive((i) => Math.min(items.length - 1, i + 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActive((i) => Math.max(0, i - 1))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      if (open && active >= 0 && items[active]) choose(items[active])
      else if (onSubmitText && value.trim()) {
        onSubmitText(value.trim())
        setOpen(false)
      }
    } else if (e.key === 'Escape') {
      setOpen(false)
    }
  }

  const showList = open && (items.length > 0 || Boolean(emptyHint && value.trim()) || Boolean(footer && value.trim()))

  return (
    <div ref={wrap} className={cn('relative', className)}>
      <div className="relative">
        {leftIcon ? <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-navy-400">{leftIcon}</span> : null}
        <input
          ref={input}
          role="combobox"
          aria-label={label}
          aria-expanded={showList}
          aria-controls={`${id}-list`}
          aria-autocomplete="list"
          aria-activedescendant={showList && active >= 0 ? `${id}-opt-${active}` : undefined}
          autoComplete="off"
          spellCheck={false}
          autoFocus={autoFocus}
          value={value}
          placeholder={placeholder}
          onChange={(e) => {
            onValueChange(e.target.value)
            setOpen(true)
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKey}
          className={cn(
            'w-full rounded-2xl border border-line bg-baby-100/70 text-navy-900 placeholder:text-navy-400/80 transition-[border,box-shadow,background]',
            'hover:border-navy-200 focus:border-baby-600 focus:bg-white focus:outline-none focus:ring-4 focus:ring-baby-300/45',
            size === 'lg' ? 'h-14 text-[16px]' : 'h-12 text-[15px]',
            leftIcon ? 'pl-11' : 'pl-4',
            value ? 'pr-10' : 'pr-4',
            inputClassName,
          )}
        />
        {value ? (
          <button
            type="button"
            onClick={() => {
              onValueChange('')
              input.current?.focus()
            }}
            className="absolute right-3 top-1/2 grid size-7 -translate-y-1/2 place-items-center rounded-md text-navy-400 hover:bg-baby-200 hover:text-navy-800"
            aria-label="Limpar"
          >
            <X className="size-4" />
          </button>
        ) : null}
      </div>
      {showList ? (
        <div className="absolute inset-x-0 top-[calc(100%+6px)] z-[600] overflow-hidden rounded-2xl border border-line bg-white shadow-lift animate-fade-in">
          <ul id={`${id}-list`} role="listbox" aria-label={label} className="scrollbar-thin max-h-80 overflow-y-auto py-1.5">
            {items.map((item, i) => (
              <li
                key={item.key}
                id={`${id}-opt-${i}`}
                role="option"
                aria-selected={i === active}
                onMouseDown={(e) => e.preventDefault()}
                onMouseEnter={() => setActive(i)}
                onClick={() => choose(item)}
                className={cn('flex cursor-pointer items-center gap-3 px-4 py-2.5', i === active ? 'bg-baby-100' : '')}
              >
                {item.icon ? <span className="shrink-0 text-navy-500">{item.icon}</span> : null}
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[14.5px] font-medium text-navy-900">{item.label}</span>
                  {item.detail ? <span className="block truncate text-xs text-navy-400">{item.detail}</span> : null}
                </span>
                {item.badge ? (
                  <span className="shrink-0 rounded-full bg-baby-100 px-2 py-0.5 text-[11px] font-medium text-navy-600">{item.badge}</span>
                ) : null}
              </li>
            ))}
            {!items.length && emptyHint ? <li className="px-4 py-3 text-sm text-navy-400">{emptyHint}</li> : null}
          </ul>
          {footer ? <div className="border-t border-line bg-baby-50 px-4 py-2.5 text-xs text-navy-400">{footer}</div> : null}
        </div>
      ) : null}
    </div>
  )
}
