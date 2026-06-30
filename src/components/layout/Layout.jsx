import Header from './Header'

/**
 * Page layout wrapper. Renders the global header above max-width constrained content.
 * @param {{ children: React.ReactNode }} props
 */
export default function Layout({ children }) {
  return (
    <div className="min-h-screen bg-gray-950 text-gray-100 font-sans">
      <Header />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {children}
      </main>
    </div>
  )
}
