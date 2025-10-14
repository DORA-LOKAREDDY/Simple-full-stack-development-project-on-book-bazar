import React from 'react'
import { BookOpen } from 'lucide-react'

export const LoadingFallback: React.FC = () => {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center">
      <div className="text-center">
        <BookOpen className="mx-auto h-16 w-16 text-indigo-600 animate-pulse mb-4" />
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Book Bazaar</h2>
        <p className="text-gray-600 mb-8">Loading your book exchange platform...</p>
        
        <div className="flex space-x-1">
          <div className="w-2 h-2 bg-indigo-600 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
          <div className="w-2 h-2 bg-indigo-600 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
          <div className="w-2 h-2 bg-indigo-600 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
        </div>
        
        <div className="mt-8">
          <p className="text-sm text-gray-500">
            If this takes too long, there might be a connection issue.
          </p>
          <button 
            onClick={() => window.location.reload()} 
            className="mt-2 text-indigo-600 hover:text-indigo-700 text-sm font-medium underline"
          >
            Refresh Page
          </button>
        </div>
      </div>
    </div>
  )
}