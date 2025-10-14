import React, { useEffect, useState, useCallback } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { Heart, MessageCircle, Edit, Trash2, Calendar, User } from 'lucide-react'
import { supabase, type Book } from '../lib/supabase'
import { useAuth } from '../hooks/useAuth'

export const BookDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>()
  const { user, isAdmin } = useAuth()
  const navigate = useNavigate()
  const [book, setBook] = useState<Book | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string>('')
  const [isInWishlist, setIsInWishlist] = useState(false)
  const [wishlistLoading, setWishlistLoading] = useState(false)

  const fetchBook = useCallback(async () => {
    try {
      setLoading(true)
      const { data, error } = await supabase
        .from('books')
        .select(`
          *,
          owner:profiles(name, email, phone)
        `)
        .eq('id', id)
        .single()

      if (error) throw error
      setBook(data)
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'An unexpected error occurred'
      setError(errorMessage)
    } finally {
      setLoading(false)
    }
  }, [id])

  const checkWishlistStatus = useCallback(async () => {
    if (!user || !id) return

    try {
      const { data, error } = await supabase
        .from('wishlist')
        .select('id')
        .eq('user_id', user.id)
        .eq('book_id', id)
        .maybeSingle()

      if (error && error.code !== 'PGRST116') throw error
      setIsInWishlist(!!data)
    } catch (error) {
      console.error('Error checking wishlist status:', error)
    }
  }, [user, id])

  useEffect(() => {
    if (id) {
      fetchBook()
    }
  }, [id, fetchBook])

  useEffect(() => {
    if (user && id) {
      checkWishlistStatus()
    }
  }, [user, id, checkWishlistStatus])

  const handleDelete = async () => {
    if (!book || !confirm('Are you sure you want to delete this book listing?')) return

    try {
      const { error } = await supabase
        .from('books')
        .delete()
        .eq('id', book.id)

      if (error) throw error
      navigate('/my-books')
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'An unexpected error occurred'
      setError(errorMessage)
    }
  }

  const handleWishlistToggle = async () => {
    if (!user || !book) return

    setWishlistLoading(true)
    try {
      if (isInWishlist) {
        // Remove from wishlist
        const { error } = await supabase
          .from('wishlist')
          .delete()
          .eq('user_id', user.id)
          .eq('book_id', book.id)

        if (error) throw error
        setIsInWishlist(false)
      } else {
        // Add to wishlist
        const { error } = await supabase
          .from('wishlist')
          .insert({
            user_id: user.id,
            book_id: book.id
          })

        if (error) throw error
        setIsInWishlist(true)
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to update wishlist'
      setError(errorMessage)
    } finally {
      setWishlistLoading(false)
    }
  }

  const handleWhatsAppContact = () => {
    if (!book) return
    const message = `Hi! I'm interested in your book "${book.title}" by ${book.author} listed on Book Bazaar for ₹${book.price}. Is it still available?`
    const phoneNumber = book.owner?.phone
    console.log('BookDetails WhatsApp Debug:', { phoneNumber, owner: book.owner, bookId: book.id })
    const whatsappUrl = phoneNumber
      ? `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`
      : `https://wa.me/?text=${encodeURIComponent(message)}`
    console.log('Opening WhatsApp URL:', whatsappUrl)
    window.open(whatsappUrl, '_blank')
  }

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex justify-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-indigo-500"></div>
        </div>
      </div>
    )
  }

  if (error || !book) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Book Not Found</h1>
          <p className="text-gray-600 mb-8">{error || 'The book you are looking for does not exist.'}</p>
          <Link
            to="/"
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700"
          >
            Back to Home
          </Link>
        </div>
      </div>
    )
  }

  const isOwner = user?.id === book.owner_id
  const canDelete = isOwner || isAdmin

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="bg-white rounded-lg shadow-lg overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 p-8">
          {/* Book Image */}
          <div>
            <div className="aspect-w-3 aspect-h-4 bg-gray-200 rounded-lg overflow-hidden">
              {book.image_url ? (
                <img
                  src={book.image_url}
                  alt={book.title}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-96 flex items-center justify-center bg-gray-100">
                  <span className="text-gray-400 text-lg">No Image Available</span>
                </div>
              )}
            </div>
          </div>

          {/* Book Details */}
          <div>
            <div className="mb-6">
              <h1 className="text-3xl font-bold text-gray-900 mb-2">{book.title}</h1>
              <p className="text-xl text-gray-600 mb-4">by {book.author}</p>
              
              <div className="flex items-center space-x-4 mb-4">
                <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
                  {book.genre}
                </span>
                <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
                  {book.condition}
                </span>
              </div>

              <div className="text-4xl font-bold text-indigo-600 mb-6">
                ₹{book.price}
              </div>

              {book.description && (
                <div className="mb-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Description</h3>
                  <p className="text-gray-700 leading-relaxed">{book.description}</p>
                </div>
              )}

              {/* Owner Info */}
              <div className="mb-6 p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center mb-2">
                  <User className="h-5 w-5 text-gray-400 mr-2" />
                  <span className="text-sm text-gray-600">Listed by</span>
                </div>
                <p className="font-semibold text-gray-900">{book.owner?.name}</p>
                <div className="flex items-center mt-1">
                  <Calendar className="h-4 w-4 text-gray-400 mr-2" />
                  <span className="text-sm text-gray-500">
                    Listed on {new Date(book.created_at).toLocaleDateString()}
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-3">
                {user && !isOwner && (
                  <>
                    <button
                      onClick={handleWhatsAppContact}
                      className="w-full flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-green-600 hover:bg-green-700"
                    >
                      <MessageCircle className="h-5 w-5 mr-2" />
                      Contact Seller via WhatsApp
                    </button>
                    
                    <button
                      onClick={handleWishlistToggle}
                      disabled={wishlistLoading}
                      className={`w-full flex items-center justify-center px-6 py-3 border text-base font-medium rounded-md ${
                        isInWishlist
                          ? 'border-red-300 text-red-700 bg-red-50 hover:bg-red-100'
                          : 'border-gray-300 text-gray-700 bg-white hover:bg-gray-50'
                      } disabled:opacity-50 disabled:cursor-not-allowed`}
                    >
                      <Heart className={`h-5 w-5 mr-2 ${isInWishlist ? 'fill-current text-red-500' : ''}`} />
                      {wishlistLoading ? 'Updating...' : (isInWishlist ? 'Remove from Wishlist' : 'Add to Wishlist')}
                    </button>
                  </>
                )}

                {isOwner && (
                  <div className="flex space-x-3">
                    <Link
                      to={`/books/${book.id}/edit`}
                      className="flex-1 flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700"
                    >
                      <Edit className="h-5 w-5 mr-2" />
                      Edit
                    </Link>
                    
                    <button
                      onClick={handleDelete}
                      className="flex items-center justify-center px-6 py-3 border border-red-300 text-base font-medium rounded-md text-red-700 bg-white hover:bg-red-50"
                    >
                      <Trash2 className="h-5 w-5" />
                    </button>
                  </div>
                )}

                {!user && (
                  <div className="text-center">
                    <p className="text-gray-600 mb-4">Sign in to contact the seller</p>
                    <Link
                      to="/login"
                      className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700"
                    >
                      Sign In
                    </Link>
                  </div>
                )}

                {canDelete && isAdmin && !isOwner && (
                  <button
                    onClick={handleDelete}
                    className="w-full flex items-center justify-center px-6 py-3 border border-red-300 text-base font-medium rounded-md text-red-700 bg-red-50 hover:bg-red-100"
                  >
                    <Trash2 className="h-5 w-5 mr-2" />
                    Delete (Admin)
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}