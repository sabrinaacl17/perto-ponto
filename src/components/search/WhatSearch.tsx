import { useMemo, useState } from 'react'
import { HeartPulse, Search, Stethoscope } from 'lucide-react'
import { Combobox } from '@/components/ui/Combobox'
import { useReferenceData } from '@/data/context'
import { searchWhat, whatFromKey, type WhatQuery } from '@/domain/search'

interface Props {
  value: WhatQuery | null
  onChange: (w: WhatQuery) => void
  size?: 'md' | 'lg'
  className?: string
  placeholder?: string
}

/** "Buscar outra especialidade ou necessidade" — linguagem simples, sem diagnóstico. */
export function WhatSearch({ value, onChange, size = 'md', className, placeholder }: Props) {
  const ref = useReferenceData()
  const [text, setText] = useState(value?.label ?? '')
  const suggestions = useMemo(() => searchWhat(ref, text), [ref, text])
  return (
    <Combobox
      className={className}
      size={size}
      label="Especialidade, profissão, serviço ou necessidade"
      placeholder={placeholder ?? 'Ex.: dor de cabeça, cardiologista, fisioterapia, exame de sangue'}
      leftIcon={<Search className="size-[18px]" />}
      value={text}
      onValueChange={setText}
      items={suggestions.map((s) => ({
        key: s.key,
        label: s.label,
        detail: s.detail,
        icon: s.key.startsWith('n:') ? <HeartPulse className="size-4" /> : <Stethoscope className="size-4" />,
      }))}
      onSelect={(item) => {
        const w = whatFromKey(ref, item.key)
        if (w) {
          setText(w.label)
          onChange(w)
        }
      }}
      emptyHint="Nada encontrado. Tente outra palavra, como “coração”, “pele” ou “exame”."
    />
  )
}
