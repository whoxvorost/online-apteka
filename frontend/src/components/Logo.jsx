import { Link } from 'react-router-dom'
import { cn } from '@/lib/utils'

export function LogoMark({ className }) {
  return (
    <svg viewBox="0 0 40 40" className={cn('size-9', className)} aria-hidden="true">
      <defs>
        <linearGradient id="logo-drop" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#6fa5b3" />
          <stop offset="1" stopColor="#3d6f7d" />
        </linearGradient>
      </defs>
      <path d="M20 2C20 2 6 17.5 6 26a14 14 0 0 0 28 0C34 17.5 20 2 20 2Z" fill="url(#logo-drop)" />
      <path d="M17.6 18h4.8v5.6H28v4.8h-5.6V34h-4.8v-5.6H12v-4.8h5.6Z" fill="#fff" />
      <path d="M13 21.5c1-3 3-6.2 4.5-8.3" stroke="#d9e7e8" strokeWidth="1.6" strokeLinecap="round" fill="none" opacity="0.8" />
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
