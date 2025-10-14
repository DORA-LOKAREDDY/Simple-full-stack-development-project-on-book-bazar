import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase, type Book } from '../lib/supabase'
import { BookCard } from '../components/books/BookCard'
import { SearchAndFilters } from '../components/books/SearchAndFilters'
import type { SearchFilters } from '../components/books/SearchAndFilters'

export const HomePage: React.FC = () => {
  const [books, setBooks] = useState<Book[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string>('')

  useEffect(() => {
    fetchBooks()
  }, [])

  const fetchBooks = async () => {
    try {
      console.log('HomePage: Starting to fetch books...')
      setLoading(true)
      setError('')

      const { data, error } = await supabase
        .from('books')
        .select(`
          *,
          owner:profiles(name, email, phone)
        `)
        .order('created_at', { ascending: false })

      if (error) {
        console.error('HomePage: Error fetching books:', error)
        throw error
      }

      console.log('HomePage: Successfully fetched books:', data?.length || 0)
      setBooks(data || [])
    } catch (error) {
      console.error('HomePage: Exception in fetchBooks:', error)
      const errorMessage = error instanceof Error ? error.message : 'Failed to load books'
      setError(errorMessage)
    } finally {
      console.log('HomePage: Setting loading to false')
      setLoading(false)
    }
  }

  const handleSearch = async (searchTerm: string, filters: SearchFilters) => {
    try {
      console.log('HomePage: Starting search with term:', searchTerm, 'filters:', filters)
      setLoading(true)
      setError('')

      let query = supabase
        .from('books')
        .select(`
          *,
          owner:profiles(name, email, phone)
        `)

      // Search by title or author
      if (searchTerm) {
        query = query.or(`title.ilike.%${searchTerm}%,author.ilike.%${searchTerm}%`)
      }

      // Apply filters
      if (filters.genre && filters.genre !== 'all') {
        query = query.eq('genre', filters.genre)
      }

      if (filters.condition && filters.condition !== 'all') {
        query = query.eq('condition', filters.condition)
      }

      if (filters.minPrice) {
        query = query.gte('price', filters.minPrice)
      }

      if (filters.maxPrice) {
        query = query.lte('price', filters.maxPrice)
      }

      query = query.order('created_at', { ascending: false })

      const { data, error } = await query

      if (error) {
        console.error('HomePage: Error in search:', error)
        throw error
      }

      console.log('HomePage: Search completed, found books:', data?.length || 0)
      setBooks(data || [])
    } catch (error) {
      console.error('HomePage: Exception in handleSearch:', error)
      const errorMessage = error instanceof Error ? error.message : 'Search failed'
      setError(errorMessage)
    } finally {
      console.log('HomePage: Search loading set to false')
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex justify-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-indigo-500"></div>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Hero Section */}
      <div className="text-center mb-12">
        <h1 className="text-4xl font-extrabold text-gray-900 sm:text-5xl">
          Welcome to Book Bazaar
        </h1>
        <p className="mt-4 text-xl text-gray-600">
          Discover, exchange, and sell used books with fellow book enthusiasts
        </p>
        <div className="mt-8">
          <Link
            to="/books/new"
            className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700"
          >
            List Your Book
          </Link>
        </div>
      </div>

      {/* Search and Filters */}
      <SearchAndFilters onSearch={handleSearch} />

      {/* Error Message */}
      {error && (
        <div className="mb-6 rounded-md bg-red-50 p-4">
          <div className="text-sm text-red-700">{error}</div>
        </div>
      )}

      {/* Books Grid */}
      <div className="mt-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">
          Available Books ({books.length})
        </h2>
        
        {books.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-gray-500 text-lg">
              No books found. Be the first to list a book!
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {books.map((book) => (
              <BookCard key={book.id} book={book} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}