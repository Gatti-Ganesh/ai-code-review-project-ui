import PropTypes from 'prop-types'

const SEVERITY_STYLES = {
  CRITICAL: 'bg-red-500/20 text-red-400 border-red-500/30',
  HIGH:     'bg-orange-500/20 text-orange-400 border-orange-500/30',
  MEDIUM:   'bg-yellow-400/20 text-yellow-400 border-yellow-400/30',
  LOW:      'bg-blue-400/20 text-blue-400 border-blue-400/30',
  INFO:     'bg-gray-500/20 text-gray-400 border-gray-500/30',
}

/**
 * Colored pill badge for code issue severity levels.
 * @param {{ severity: 'CRITICAL'|'HIGH'|'MEDIUM'|'LOW'|'INFO' }} props
 */
export default function SeverityBadge({ severity }) {
  const styles = SEVERITY_STYLES[severity] ?? SEVERITY_STYLES.INFO
  return (
    <span className={`px-2 py-0.5 rounded-full text-xs font-medium border ${styles}`}>
      {severity}
    </span>
  )
}

SeverityBadge.propTypes = {
  severity: PropTypes.oneOf(['CRITICAL', 'HIGH', 'MEDIUM', 'LOW', 'INFO']).isRequired,
}
