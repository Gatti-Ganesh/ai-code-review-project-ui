import UploadPanel from '../components/upload/UploadPanel'
import ReviewDashboard from '../components/review/ReviewDashboard'

export default function HomePage() {
  return (
    <div className="space-y-10">
      <div>
        <h1 className="text-2xl font-semibold text-white mb-1">Code Review Assistant</h1>
        <p className="text-gray-400">Upload a file or connect a GitHub repo to get started.</p>
      </div>

      <UploadPanel />

      <div>
        <h2 className="text-lg font-medium text-white mb-4">Recent Reviews</h2>
        <ReviewDashboard />
      </div>
    </div>
  )
}
