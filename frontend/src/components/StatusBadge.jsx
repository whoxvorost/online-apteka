import { STATUS_COLORS } from '../utils'

export default function StatusBadge({ status, label }) {
  return <span className={`badge bg-${STATUS_COLORS[status] || 'secondary'}`}>{label}</span>
}
