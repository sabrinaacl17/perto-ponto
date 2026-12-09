import { useEffect, useMemo, useState } from 'react'
import { Building, Landmark, LocateFixed, MapPin, MapPinned, Navigation, Search } from 'lucide-react'
import { Combobox, type ComboItem } from '@/components/ui/Combobox'
import { Button } from '@/components/ui/Button'
import { useReferenceData } from '@/data/context'
import { PLACE_KIND_LABEL, saveSessionPlace, searchPlaces, type Place } from '@/domain/places'
import { geocodeAddress, OFFLINE, type AddressHit } from '@/lib/external'
import { municipalityAt } from '@/lib/ro-geo'
import { cn } from '@/lib/cn'

const ICON: Record<Place['kind'], typeof MapPin> = {
  municipio: Building,
  distrito: MapPin,
  regiao: Landmark,
  endereco: MapPinned,
  gps: Navigation,
}

interface Props {
  value: Place | null
  onChange: (p: Place) => void
  size?: 'md' | 'lg'
  className?: string
  autoFocus?: boolean
  compact?: boolean
  label?: string
  placeholder?: string
  /** Texto digitado, mesmo sem escolher uma sugestão. */
  onTextChange?: (text: string) => void
}

export function TerritorialSearch({ value, onChange, size = 'lg', className, autoFocus, compact, label, placeholder, onTextChange }: Props) {
  const ref = useReferenceData()
  const [text, setText] = useState(value?.label ?? '')
  const [busy, setBusy] = useState<'gps' | 'address' | null>(null)
  const [message, setMessage] = useState<string | null>(null)
  const [addressHits, setAddressHits] = useState<AddressHit[]>([])

  // escolhido de fora (por exemplo, no mapa): mostra o nome no campo
  const chosen = value?.label
  useEffect(() => {
    if (chosen) setText(chosen)
  }, [chosen])
  const suggestions = useMemo(() => searchPlaces(ref, text), [ref, text])
  const items: ComboItem[] = suggestions.map(({ place }) => {
    const Icon = ICON[place.kind]
    return { key: place.key, label: place.label, detail: place.detail, badge: PLACE_KIND_LABEL[place.kind], icon: <Icon className="size-4" /> }
  })

  const pick = (p: Place) => {
    setText(p.label)
    onTextChange?.(p.label)
    setMessage(null)
    setAddressHits([])
    if (p.kind === 'gps' || p.kind === 'endereco') saveSessionPlace(p)
    onChange(p)
  }

  const placeFromPoint = async (lat: number, lng: number, kind: 'gps' | 'endereco', label: string): Promise<Place | null> => {
    const loc = await municipalityAt({ lat, lng }, ref.municipalities)
    if (!loc.insideRo || loc.municipalityId == null) {
      setMessage('Esse ponto parece estar fora de Rondônia. Escolha um município da lista.')
      return null
    }
    const m = ref.municipalityById.get(loc.municipalityId)!
    return {
      kind,
      key: kind === 'gps' ? 'gps' : 'end',
      label,
      detail: `${kind === 'gps' ? 'Localização atual' : 'Endereço'} · ${m.name}`,
      lat,
      lng,
      municipalityId: m.id,
      regionId: m.health_region_id,
      note: loc.byNearest ? `Município estimado pela sede mais próxima (${m.name}).` : undefined,
    }
  }

  const useMyLocation = () => {
    setMessage(null)
    if (!('geolocation' in navigator)) {
      setMessage('Seu navegador não oferece localização. Digite o município.')
      return
    }
    setBusy('gps')
    // O navegador pede autorização à pessoa; a coordenada não sai deste dispositivo.
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const p = await placeFromPoint(pos.coords.latitude, pos.coords.longitude, 'gps', 'Minha localização')
          if (p) pick(p)
        } finally {
          setBusy(null)
        }
      },
      (err) => {
        setBusy(null)
        setMessage(
          err.code === err.PERMISSION_DENIED
            ? 'Localização não autorizada. Tudo bem: digite seu município ou distrito.'
            : 'Não foi possível obter sua localização agora. Digite seu município.',
        )
      },
      { enableHighAccuracy: false, timeout: 15_000, maximumAge: 300_000 },
    )
  }

  const searchAddress = async (q: string) => {
    if (OFFLINE) {
      setMessage('A busca de endereço está desativada. Escolha um município ou distrito.')
      return
    }
    setBusy('address')
    setMessage(null)
    try {
      const hits = await geocodeAddress(q)
      setAddressHits(hits)
      if (!hits.length) setMessage('Endereço não encontrado em Rondônia. Tente o nome da rua com o município, ou escolha o município.')
    } catch (e) {
      setMessage(e instanceof Error ? e.message : 'Falha na busca de endereço.')
    } finally {
      setBusy(null)
    }
  }

  return (
    <div className={cn('w-full', className)}>
      <div className={cn('flex gap-2', compact ? 'flex-row' : 'flex-col sm:flex-row')}>
        <Combobox
          className="flex-1"
          size={size}
          label={label ?? 'Onde você está? Município, distrito ou região'}
          placeholder={placeholder ?? 'Digite seu município, distrito ou endereço'}
          leftIcon={<Search className="size-[18px]" />}
          value={text}
          onValueChange={(v) => {
            setText(v)
            onTextChange?.(v)
            setAddressHits([])
          }}
          items={items}
          onSelect={(item) => {
            const s = suggestions.find((x) => x.place.key === item.key)
            if (s) pick(s.place)
          }}
          onSubmitText={(t) => void searchAddress(t)}
          autoFocus={autoFocus}
          emptyHint={OFFLINE ? 'Nenhum município ou distrito com esse nome.' : 'Nenhum município ou distrito com esse nome. Tecle Enter para buscar como endereço.'}
          footer={
            text.trim().length > 2 && !OFFLINE ? (
              <button type="button" className="font-medium text-navy-600 hover:text-navy-900" onMouseDown={(e) => e.preventDefault()} onClick={() => void searchAddress(text.trim())}>
                Buscar “{text.trim()}” como endereço (OpenStreetMap)
              </button>
            ) : null
          }
        />
        <Button
          variant="soft"
          size={size === 'lg' ? 'lg' : 'md'}
          className={cn(size === 'lg' ? 'h-14 rounded-2xl' : 'h-12 rounded-2xl', compact ? 'w-12 px-0 sm:w-auto sm:px-4' : '')}
          onClick={useMyLocation}
          loading={busy === 'gps'}
          icon={busy === 'gps' ? undefined : <LocateFixed className="size-[18px]" />}
          aria-label="Usar minha localização atual"
        >
          <span className={compact ? 'hidden sm:inline' : ''}>Usar minha localização</span>
        </Button>
      </div>
      {busy === 'address' ? <p className="mt-2 text-sm text-navy-400">Buscando endereço no OpenStreetMap…</p> : null}
      {addressHits.length ? (
        <ul className="mt-2 overflow-hidden rounded-2xl border border-line bg-white" aria-label="Endereços encontrados">
          {addressHits.map((h) => (
            <li key={`${h.lat},${h.lng}`}>
              <button
                type="button"
                className="flex w-full items-start gap-3 px-4 py-2.5 text-left text-sm hover:bg-baby-100"
                onClick={async () => {
                  const p = await placeFromPoint(h.lat, h.lng, 'endereco', h.label.split(',').slice(0, 2).join(','))
                  if (p) pick(p)
                }}
              >
                <MapPinned className="mt-0.5 size-4 shrink-0 text-navy-500" />
                <span className="text-navy-800">{h.label}</span>
              </button>
            </li>
          ))}
        </ul>
      ) : null}
      {message ? <p className="mt-2 text-sm text-navy-600" role="status">{message}</p> : null}
      {value?.note ? <p className="mt-2 text-xs text-navy-400">{value.note}</p> : null}
    </div>
  )
}
