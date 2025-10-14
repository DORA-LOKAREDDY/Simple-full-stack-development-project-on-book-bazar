import React, { useEffect, useState, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { Heart, Trash2 } from 'lucide-react'
import { supabase, type Book, type Wishlist } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'
import { BookCard } from '../components/books/BookCard'

export const WishlistPage: React.FC = () => {
  const { user } = useAuth()
  const [wishlistItems, setWishlistItems] = useState<(Wishlist & { book: Book })[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string>('')

  const fetchWishlist = useCallback(async () => {
    try {
      setLoading(true)
      const { data, error } = await supabase
        .from('wishlist')
        .select(`
          *,
          book:books(
            *,
            owner:profiles(name, email, phone)
          )
        `)
        .eq('user_id', user?.id)
        .order('created_at', { ascending: false })

      if (error) throw error
      setWishlistItems(data || [])
    } catch (error) {
      setError(error instanceof Error ? error.message : 'An error occurred while fetching wishlist')
    } finally {
      setLoading(false)
    }
  }, [user?.id])

  useEffect(() => {
    if (user) {
      fetchWishlist()
    }
  }, [user, fetchWishlist])

  const removeFromWishlist = async (wishlistId: string) => {
    try {
      const { error } = await supabase
        .from('wishlist')
        .delete()
        .eq('id', wishlistId)

      if (error) throw error
      
      setWishlistItems(prev => prev.filter(item => item.id !== wishlistId))
    } catch (error) {
      setError(error instanceof Error ? error.message : 'An error occurred while removing from wishlist')
    }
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
      <div className="flex items-center mb-8">
        <Heart className="h-8 w-8 text-red-500 mr-3" />
        <h1 className="text-3xl font-bold text-gray-900">My Wishlist</h1>
      </div>

      {error && (
        <div className="rounded-md bg-red-50 p-4 mb-6">
          <div className="text-sm text-red-700">{error}</div>
        </div>
      )}

      {wishlistItems.length === 0 ? (
        <div className="text-center py-12">
          <Heart className="mx-auto h-12 w-12 text-gray-400 mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No books in your wishlist yet</h3>
          <p className="text-gray-500 mb-6">Start browsing books and save your favorites!</p>
          <Link
            to="/"
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
          >
            Browse Books
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {wishlistItems.map((item) => (
            <div key={item.id} className="relative">
              <BookCard book={item.book} />
              <button
                onClick={() => removeFromWishlist(item.id)}
                className="absolute top-2 right-2 p-2 bg-white rounded-full shadow-md hover:bg-red-50 hover:text-red-600 transition-colors"
                title="Remove from wishlist"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}

      {wishlistItems.length > 0 && (
        <div className="mt-8 text-center">
          <p className="text-sm text-gray-500">
            {wishlistItems.length} book{wishlistItems.length !== 1 ? 's' : ''} in your wishlist
          </p>
        </div>
      )}
    </div>
  )
}