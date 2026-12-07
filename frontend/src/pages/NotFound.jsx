import { SearchX } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import EmptyState from '../components/EmptyState'

export default function NotFound() {
  return (
    <EmptyState icon={SearchX} title="Сторінку не знайдено" description="Можливо, посилання застаріло. Почніть з каталогу.">
      <Button asChild>
        <Link to="/">До каталогу</Link>
      </Button>
    </EmptyState>
  )
}
