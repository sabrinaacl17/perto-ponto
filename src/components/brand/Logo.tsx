// Marca Perto Ponto: o arquivo ORIGINAL enviado pela marca (public/brand/perto-ponto-logo-original.jpg),
// exibido sem nenhuma alteração. O SVG só enquadra a área desenhada do arquivo (sem a margem branca).
import { cn } from '@/lib/cn'
import { LOGO_SRC, LOGO_UNITS } from '@/intro/logo'

/** Área desenhada da logo no arquivo, na escala de 2400 unidades: estetoscópio, divisória e "PERTO PONTO". */
export const LOGO_CONTENT = { x: 486, y: 720, w: 1643, h: 961 }

interface LogoProps {
  className?: string
  /** Sobre fundo escuro, a logo (de fundo branco) fica num cartão branco. */
  inverse?: boolean
  /** Sobre fundo colorido claro: também num cartão branco, para o fundo do arquivo não aparecer como um quadrado. */
  card?: boolean
  size?: 'sm' | 'md' | 'lg'
  /** Identifica a logo do cabeçalho, onde a abertura animada termina. */
  brandTarget?: string
}

// `decoding` existe em SVGImageElement, mas não nos tipos do React: decodifica o arquivo grande sem travar a página.
const ASYNC_DECODE = { decoding: 'async' } as object

const HEIGHT = { sm: 'h-[54px]', md: 'h-16', lg: 'h-24' }

export function Logo({ className, inverse = false, card = false, size = 'md', brandTarget }: LogoProps) {
  const boxed = inverse || card
  const svg = (
    <svg
      viewBox={`${LOGO_CONTENT.x} ${LOGO_CONTENT.y} ${LOGO_CONTENT.w} ${LOGO_CONTENT.h}`}
      className={cn(HEIGHT[size], 'block w-auto', boxed ? null : className)}
      role="img"
      aria-label="Perto Ponto"
      data-brand-logo={brandTarget}
    >
      <image href={LOGO_SRC} x={0} y={0} width={LOGO_UNITS} height={LOGO_UNITS} preserveAspectRatio="none" {...ASYNC_DECODE} />
    </svg>
  )
  if (!boxed) return svg
  return <span className={cn('inline-block rounded-2xl bg-white px-3 py-2', card && 'shadow-soft', className)}>{svg}</span>
}
