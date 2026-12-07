import { Info } from 'lucide-react'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'

export default function Hint({ text, side = 'top', children }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>{children}</TooltipTrigger>
      <TooltipContent side={side} sideOffset={4}>
        {text}
      </TooltipContent>
    </Tooltip>
  )
}

export function InfoHint({ text }) {
  return (
    <Hint text={text}>
      <button type="button" className="inline-flex align-middle text-muted-foreground transition-colors hover:text-teal" aria-label={text}>
        <Info className="size-4" />
      </button>
    </Hint>
  )
}
