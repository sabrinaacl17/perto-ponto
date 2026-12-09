import { useEffect, useMemo, useState } from 'react'
import { Building2, HeartPulse, Search, Stethoscope } from 'lucide-react'
import { Combobox } from '@/components/ui/Combobox'
import { useReferenceData } from '@/data/context'
import { searchWhat, whatFromKey, type WhatQuery } from '@/domain/search'

interface Props {
  value: WhatQuery | null
  onChange: (w: WhatQuery) => void
  size?: 'md' | 'lg'
  className?: string
  placeholder?: string
  label?: string
  /** Texto digitado, mesmo sem escolher uma sugestão (a página inicial usa a melhor sugestão ao buscar). */
  onTextChange?: (text: string) => void
}

/** "Buscar outra especialidade ou necessidade" — linguagem simples, sem diagnóstico. */
export function WhatSearch({ value, onChange, size = 'md', className, placeholder, label, onTextChange }: Props) {
  const ref = useReferenceData()
  const [text, setText] = useState(value?.label ?? '')
  // escolhido de fora (por exemplo, num cartão de especialidade): mostra o nome no campo
  const chosen = value?.label
  useEffect(() => {
    if (chosen) setText(chosen)
  }, [chosen])
  const suggestions = useMemo(() => searchWhat(ref, text), [ref, text])
  return (
    <Combobox
      className={className}
      size={size}
      label={label ?? 'Especialidade, profissão, serviço ou necessidade'}
      placeholder={placeholder ?? 'Ex.: dor de cabeça, cardiologista, fisioterapia, exame de sangue'}
      leftIcon={<Search className="size-[18px]" />}
      value={text}
      onValueChange={(t) => {
        setText(t)
        onTextChange?.(t)
      }}
      items={suggestions.map((s) => ({
        key: s.key,
        label: s.label,
        detail: s.detail,
        icon: s.key.startsWith('n:') ? <HeartPulse className="size-4" /> : s.key.startsWith('c:') ? <Building2 className="size-4" /> : <Stethoscope className="size-4" />,
      }))}
      onSelect={(item) => {
        const w = whatFromKey(ref, item.key)
        if (w) {
          setText(w.label)
          onTextChange?.(w.label)
          onChange(w)
        }
      }}
      emptyHint="Nada encontrado. Tente outra palavra, como “coração”, “pele” ou “exame”."
    />
  )
}
