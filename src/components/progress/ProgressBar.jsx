import PropTypes from 'prop-types'

/**
 * Labeled progress bar with percentage display.
 * @param {{ value: number, label: string, className?: string }} props
 */
export default function ProgressBar({ value, label, className = '' }) {
  return (
    <div className={className}>
      <div className="flex justify-between text-xs text-gray-400 mb-1">
        <span>{label}</span>
        <span>{value}%</span>
      </div>
      <div className="w-full bg-gray-800 rounded-full h-1.5">
        <div
          className="bg-blue-500 h-1.5 rounded-full transition-all duration-300"
          style={{ width: `${value}%` }}
        />
      </div>
    </div>
  )
}

ProgressBar.propTypes = {
  value: PropTypes.number.isRequired,
  label: PropTypes.string.isRequired,
  className: PropTypes.string,
}
