import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Users, BookOpen, Activity, Trash2, Eye, Calendar } from 'lucide-react'
import { supabase, type Book } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'

interface AdminStats {
  totalUsers: number
  totalBooks: number
  totalActivity: number
  recentBooks: Book[]
  recentActivity: {
    id: string
    type: string
    created_at: string
    user?: {
      name: string
      email: string
    }
  }[]
}

export const AdminDashboardPage: React.FC = () => {
  const { isAdmin } = useAuth()
  const [stats, setStats] = useState<AdminStats>({
    totalUsers: 0,
    totalBooks: 0,
    totalActivity: 0,
    recentBooks: [],
    recentActivity: []
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string>('')

  useEffect(() => {
    if (isAdmin) {
      fetchAdminStats()
    }
  }, [isAdmin])

  const fetchAdminStats = async () => {
    try {
      setLoading(true)
      
      // Fetch total counts
      const [usersResult, booksResult, activityResult] = await Promise.all([
        supabase.from('profiles').select('id', { count: 'exact', head: true }),
        supabase.from('books').select('id', { count: 'exact', head: true }),
        supabase.from('activity_log').select('id', { count: 'exact', head: true })
      ])

      // Fetch recent books
      const { data: recentBooks } = await supabase
        .from('books')
        .select(`
          *,
          owner:profiles(name, email, phone)
        `)
        .order('created_at', { ascending: false })
        .limit(5)

      // Fetch recent activity
      const { data: recentActivity } = await supabase
        .from('activity_log')
        .select(`
          *,
          user:profiles(name, email)
        `)
        .order('created_at', { ascending: false })
        .limit(10)

      setStats({
        totalUsers: usersResult.count || 0,
        totalBooks: booksResult.count || 0,
        totalActivity: activityResult.count || 0,
        recentBooks: recentBooks || [],
        recentActivity: recentActivity || []
      })
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'An unexpected error occurred'
      setError(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  const deleteBook = async (bookId: string) => {
    if (!confirm('Are you sure you want to delete this book listing?')) {
      return
    }

    try {
      const { error } = await supabase
        .from('books')
        .delete()
        .eq('id', bookId)

      if (error) throw error
      
      // Refresh data
      fetchAdminStats()
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'An unexpected error occurred'
      setError(errorMessage)
    }
  }

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'user_registered':
        return <Users className="h-4 w-4 text-green-500" />
      case 'book_listed':
        return <BookOpen className="h-4 w-4 text-blue-500" />
      case 'book_deleted':
        return <Trash2 className="h-4 w-4 text-red-500" />
      default:
        return <Activity className="h-4 w-4 text-gray-500" />
    }
  }

  const formatActivityType = (type: string) => {
    return type.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())
  }

  if (!isAdmin) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Access Denied</h1>
          <p className="text-gray-600">You don't have permission to access this page.</p>
        </div>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-500"></div>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Admin Dashboard</h1>
      
      {error && (
        <div className="rounded-md bg-red-50 p-4 mb-6">
          <div className="text-sm text-red-700">{error}</div>
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <Users className="h-12 w-12 text-indigo-500" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Total Users</p>
              <p className="text-2xl font-semibold text-gray-900">{stats.totalUsers}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <BookOpen className="h-12 w-12 text-green-500" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Total Books</p>
              <p className="text-2xl font-semibold text-gray-900">{stats.totalBooks}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <Activity className="h-12 w-12 text-yellow-500" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Total Activities</p>
              <p className="text-2xl font-semibold text-gray-900">{stats.totalActivity}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Books */}
        <div className="bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-medium text-gray-900">Recent Book Listings</h2>
          </div>
          <div className="p-6">
            {stats.recentBooks.length === 0 ? (
              <p className="text-gray-500 text-center py-4">No books listed yet</p>
            ) : (
              <div className="space-y-4">
                {stats.recentBooks.map((book) => (
                  <div key={book.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div className="flex-1">
                      <h3 className="font-medium text-gray-900">{book.title}</h3>
                      <p className="text-sm text-gray-500">by {book.author}</p>
                      <p className="text-sm text-gray-500">Listed by: {book.owner?.name}</p>
                      <p className="text-sm font-medium text-indigo-600">₹{book.price}</p>
                    </div>
                    <div className="flex space-x-2">
                      <Link
                        to={`/books/${book.id}`}
                        className="p-2 text-blue-600 hover:bg-blue-100 rounded"
                        title="View book"
                      >
                        <Eye className="h-4 w-4" />
                      </Link>
                      <button
                        onClick={() => deleteBook(book.id)}
                        className="p-2 text-red-600 hover:bg-red-100 rounded"
                        title="Delete book"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-medium text-gray-900">Recent Activity</h2>
          </div>
          <div className="p-6">
            {stats.recentActivity.length === 0 ? (
              <p className="text-gray-500 text-center py-4">No recent activity</p>
            ) : (
              <div className="space-y-4">
                {stats.recentActivity.map((activity) => (
                  <div key={activity.id} className="flex items-start space-x-3">
                    {getActivityIcon(activity.type)}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900">
                        {formatActivityType(activity.type)}
                      </p>
                      <p className="text-sm text-gray-500">
                        {activity.user?.name || 'System'}
                      </p>
                      <div className="flex items-center text-xs text-gray-400 mt-1">
                        <Calendar className="h-3 w-3 mr-1" />
                        {new Date(activity.created_at).toLocaleString()}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}