import { Link } from 'react-router-dom'
import { EmptyState } from '../components/ui'
export default function NotFound() {
  return <div className="mx-auto max-w-xl p-8"><EmptyState title="Page not found"><Link to="/" className="text-cyan-glow">Back to home</Link></EmptyState></div>
}
