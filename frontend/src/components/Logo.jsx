import { useId } from 'react'
import { Link } from 'react-router-dom'
import { cn } from '@/lib/utils'

const PETAL = 'M18.6 16 L15.4 5.6 L17 3.2 L18.5 5 L20 2.4 L21.5 5 L23 3.2 L24.6 5.6 L21.4 16 Z'
const CROSS = 'M18.8 16.5 H21.2 V18.8 H23.5 V21.2 H21.2 V23.5 H18.8 V21.2 H16.5 V18.8 H18.8 Z'

export function LogoMark({ className }) {
  const id = `petal${useId().replace(/\W/g, '')}`
  return (
    <svg viewBox="0 0 40 40" className={cn('size-9', className)} aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#3d6f7d" />
          <stop offset="1" stopColor="#6fa5b3" />
        </linearGradient>
      </defs>
      {Array.from({ length: 8 }, (_, i) => (
        <path key={i} d={PETAL} transform={`rotate(${i * 45} 20 20)`} fill={i % 2 ? '#8fc1cd' : `url(#${id})`} />
      ))}
      <circle cx="20" cy="20" r="6.2" fill="#25252b" stroke="#fff" strokeWidth="1" />
      <path d={CROSS} fill="#fff" />
    </svg>
  )
}

export default function Logo({ light = false }) {
  return (
    <Link to="/" className="flex items-center gap-2.5">
      <LogoMark />
      <div className="leading-none">
        <div className={cn('text-xl font-extrabold tracking-tight', light ? 'text-white' : 'text-coal')}>Волошка</div>
        <div className={cn('text-[11px] font-medium tracking-wide uppercase', light ? 'text-ice/70' : 'text-teal')}>
          інтернет-аптека
        </div>
      </div>
    </Link>
  )
}
