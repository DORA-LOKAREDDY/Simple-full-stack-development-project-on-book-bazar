import React, { useState, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { Heart, MessageCircle } from 'lucide-react'
import { type Book, supabase } from '../../lib/supabase'
import { useAuth } from '../../contexts/AuthContext'

interface BookCardProps {
  book: Book
}

export const BookCard: React.FC<BookCardProps> = ({ book }) => {
  const { user } = useAuth()
  const [isInWishlist, setIsInWishlist] = useState(false)
  const [loading, setLoading] = useState(false)

  const checkWishlistStatus = useCallback(async () => {
    try {
      const { data } = await supabase
        .from('wishlist')
        .select('id')
        .eq('user_id', user?.id)
        .eq('book_id', book.id)
        .single()
      
      setIsInWishlist(!!data)
    } catch {
      // Ignore errors - user is not in wishlist
      setIsInWishlist(false)
    }
  }, [user?.id, book.id])

  useEffect(() => {
    if (user && user.id !== book.owner_id) {
      checkWishlistStatus()
    }
  }, [user, book.owner_id, checkWishlistStatus])

  const toggleWishlist = async (e: React.MouseEvent) => {
    e.preventDefault() // Prevent link navigation
    e.stopPropagation() // Stop event from bubbling up

    if (!user || loading) return
    
    console.log('Toggling wishlist for book:', book.id)
    setLoading(true)
    try {
      if (isInWishlist) {
        console.log('Removing from wishlist...')
        const { error } = await supabase
          .from('wishlist')
          .delete()
          .eq('user_id', user.id)
          .eq('book_id', book.id)
        
        if (error) throw error
        console.log('Removed successfully')
        setIsInWishlist(false)
      } else {
        console.log('Adding to wishlist...')
        const { error } = await supabase
          .from('wishlist')
          .insert([{
            user_id: user.id,
            book_id: book.id
          }])
        
        if (error) throw error
        console.log('Added successfully')
        setIsInWishlist(true)
      }
    } catch (error) {
      console.error('Error toggling wishlist:', error)
    } finally {
      setLoading(false)
    }
  }

  const getConditionColor = (condition: string) => {
    switch (condition) {
      case 'new':
        return 'bg-green-100 text-green-800'
      case 'like-new':
        return 'bg-blue-100 text-blue-800'
      case 'good':
        return 'bg-yellow-100 text-yellow-800'
      case 'fair':
        return 'bg-orange-100 text-orange-800'
      case 'poor':
        return 'bg-red-100 text-red-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const handleWhatsAppContact = () => {
    const message = `Hi! I'm interested in your book "${book.title}" by ${book.author} listed on Book Bazaar for ₹${book.price}. Is it still available?`
    const phoneNumber = book.owner?.phone
    console.log('WhatsApp Debug:', { phoneNumber, owner: book.owner, bookId: book.id })
    const whatsappUrl = phoneNumber
      ? `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`
      : `https://wa.me/?text=${encodeURIComponent(message)}`
    console.log('Opening WhatsApp URL:', whatsappUrl)
    window.open(whatsappUrl, '_blank')
  }

  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow">
      {/* Book Image */}
      <div className="h-48 bg-gray-200 relative">
        {book.image_url ? (
          <img
            src={book.image_url}
            alt={book.title}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <span className="text-gray-400 text-sm">No Image</span>
          </div>
        )}
        
        {/* Condition Badge */}
        <div className="absolute top-2 left-2">
          <span
            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getConditionColor(
              book.condition
            )}`}
          >
            {book.condition}
          </span>
        </div>

        {/* Wishlist Button */}
        {user && user.id !== book.owner_id && (
          <button
            onClick={toggleWishlist}
            disabled={loading}
            className={`absolute top-2 right-2 p-2 bg-white rounded-full shadow-md hover:bg-gray-50 transition-colors ${loading ? 'opacity-50' : ''}`}
            title={isInWishlist ? "Remove from wishlist" : "Add to wishlist"}
          >
            <Heart className={`h-4 w-4 ${isInWishlist ? 'text-red-500 fill-current' : 'text-gray-600'}`} />
          </button>
        )}
      </div>

      {/* Book Details */}
      <div className="p-4">
        <div className="mb-2">
          <h3 className="text-lg font-semibold text-gray-900 truncate">
            {book.title}
          </h3>
          <p className="text-sm text-gray-600 truncate">by {book.author}</p>
        </div>

        <div className="mb-2">
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
            {book.genre}
          </span>
        </div>

        <div className="flex items-center justify-between mb-3">
          <span className="text-2xl font-bold text-indigo-600">
            ₹{book.price}
          </span>
          <span className="text-sm text-gray-500">
            by {book.owner?.name}
          </span>
        </div>

        {book.description && (
          <p className="text-sm text-gray-600 mb-3 line-clamp-2">
            {book.description}
          </p>
        )}

        {/* Action Buttons */}
        <div className="flex space-x-2">
          <Link
            to={`/books/${book.id}`}
            className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-800 text-center py-2 px-4 rounded text-sm font-medium"
          >
            View Details
          </Link>
          
          {user && user.id !== book.owner_id && (
            <button
              onClick={handleWhatsAppContact}
              className="flex items-center justify-center px-3 py-2 bg-green-600 hover:bg-green-700 text-white rounded text-sm font-medium"
              title="Contact seller via WhatsApp"
            >
              <MessageCircle className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  )
}