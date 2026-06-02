import Image from 'next/image'

interface FifaLogoProps {
  size?: number
  className?: string
  /** 'dark' = fundo preto (padrão do SVG) | 'light' = inverte para uso em fundo escuro */
  variant?: 'dark' | 'light'
}

/**
 * Logo oficial da FIFA World Cup 2026
 * SVG monocromático — use `variant="light"` para inverter em fundos escuros
 */
export function FifaLogo({ size = 40, className = '', variant = 'light' }: FifaLogoProps) {
  return (
    <Image
      src="/fifa-2026.svg"
      alt="FIFA World Cup 2026"
      width={size}
      height={Math.round(size * 1.545)} // proporção original: 412.75 × 636.8
      className={`fifa-logo ${className}`}
      style={{
        filter: variant === 'light' ? 'invert(1)' : 'none',
        objectFit: 'contain',
      }}
      priority
    />
  )
}
