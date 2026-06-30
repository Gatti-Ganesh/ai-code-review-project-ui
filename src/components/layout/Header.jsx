import { useNavigate } from 'react-router-dom'
import { Code2, LogOut } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'

/**
 * Global application header. Reads auth state via useAuth().
 * Shows the app logo/name on the left and a sign-out button when authenticated.
 */
export default function Header() {
  const { isAuthenticated, logout } = useAuth()
  const navigate = useNavigate()

  return (
    <header className="h-14 bg-gray-900 border-b border-gray-800 px-6 flex items-center justify-between">
      <button
        onClick={() => navigate('/')}
        className="flex items-center gap-2 text-gray-100 hover:text-white transition-colors"
      >
        <Code2 className="w-5 h-5 text-blue-400" />
        <span className="font-semibold text-sm">CodeReview AI</span>
      </button>

      {isAuthenticated && (
        <button
          onClick={logout}
          className="flex items-center gap-2 text-gray-400 hover:text-gray-100 transition-colors text-sm"
        >
          <LogOut className="w-4 h-4" />
          Sign out
        </button>
      )}
    </header>
  )
}
