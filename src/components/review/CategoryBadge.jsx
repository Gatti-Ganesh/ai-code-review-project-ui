import PropTypes from 'prop-types'
import { Bug, Shield, Wind, Zap, RefreshCw, Info } from 'lucide-react'

const CATEGORY_CONFIG = {
  BUG:         { classes: 'bg-red-900/40 text-red-300',     Icon: Bug },
  SECURITY:    { classes: 'bg-orange-900/40 text-orange-300', Icon: Shield },
  SMELL:       { classes: 'bg-purple-900/40 text-purple-300', Icon: Wind },
  PERFORMANCE: { classes: 'bg-blue-900/40 text-blue-300',   Icon: Zap },
  REFACTOR:    { classes: 'bg-teal-900/40 text-teal-300',   Icon: RefreshCw },
  INFO:        { classes: 'bg-gray-800 text-gray-400',       Icon: Info },
}

/**
 * Icon + colored badge for code review issue categories.
 * @param {{ category: 'BUG'|'SECURITY'|'SMELL'|'PERFORMANCE'|'REFACTOR'|'INFO' }} props
 */
export default function CategoryBadge({ category }) {
  const { classes, Icon } = CATEGORY_CONFIG[category] ?? CATEGORY_CONFIG.INFO
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs ${classes}`}>
      <Icon size={10} />
      {category}
    </span>
  )
}

CategoryBadge.propTypes = {
  category: PropTypes.oneOf([
    'BUG', 'SECURITY', 'SMELL', 'PERFORMANCE', 'REFACTOR', 'INFO',
  ]).isRequired,
}
