import React, { useState, useEffect, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { supabase, type Book } from '../lib/supabase'
import { useAuth } from '../hooks/useAuth'
import { Upload, X, ArrowLeft } from 'lucide-react'

interface EditBookFormData {
  title: string
  author: string
  genre: string
  condition: 'new' | 'like-new' | 'good' | 'fair' | 'poor'
  price: number
  description?: string
}

const GENRES = [
  'Fiction',
  'Non-Fiction',
  'Mystery',
  'Romance',
  'Science Fiction',
  'Fantasy',
  'Biography',
  'History',
  'Self-Help',
  'Educational',
  'Children',
  'Young Adult',
  'Other'
]

export const EditBookPage: React.FC = () => {
  const { id } = useParams<{ id: string }>()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [fetchLoading, setFetchLoading] = useState(true)
  const [error, setError] = useState<string>('')
  const [book, setBook] = useState<Book | null>(null)
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string>('')
  const [keepExistingImage, setKeepExistingImage] = useState(true)

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<EditBookFormData>()

  const fetchBook = useCallback(async () => {
    try {
      setFetchLoading(true)
      const { data, error } = await supabase
        .from('books')
        .select('*')
        .eq('id', id)
        .single()

      if (error) throw error

      // Check if user owns this book
      if (data.owner_id !== user?.id) {
        setError('You do not have permission to edit this book.')
        return
      }

      setBook(data)

      // Pre-populate form
      setValue('title', data.title)
      setValue('author', data.author)
      setValue('genre', data.genre)
      setValue('condition', data.condition)
      setValue('price', data.price)
      setValue('description', data.description || '')

      // Set existing image preview
      if (data.image_url) {
        setImagePreview(data.image_url)
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to load book details'
      setError(errorMessage)
    } finally {
      setFetchLoading(false)
    }
  }, [id, user?.id, setValue])

  useEffect(() => {
    if (id && user) {
      fetchBook()
    }
  }, [id, user, fetchBook])

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      console.log('New image selected:', file.name, file.type, file.size)
      setImageFile(file)
      setKeepExistingImage(false)

      // Create preview
      const reader = new FileReader()
      reader.onloadend = () => {
        console.log('New image preview created')
        setImagePreview(reader.result as string)
      }
      reader.onerror = (error) => {
        console.error('Error reading file:', error)
        setError('Failed to read image file')
      }
      reader.readAsDataURL(file)
    }
  }

  const removeImage = () => {
    setImageFile(null)
    setImagePreview(book?.image_url || '')
    setKeepExistingImage(true)
  }

  const uploadImage = async (file: File): Promise<string | null> => {
    try {
      console.log('Starting image upload:', file.name, file.type, file.size)

      const fileExt = file.name.split('.').pop()
      const fileName = `${crypto.randomUUID()}.${fileExt}`
      const filePath = `${fileName}`

      console.log('Uploading to bucket: book-images, path:', filePath)

      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('book-images')
        .upload(filePath, file, {
          cacheControl: '3600',
          upsert: false
        })

      if (uploadError) {
        console.error('Upload error:', uploadError)
        throw uploadError
      }

      console.log('Upload successful:', uploadData)

      const { data } = supabase.storage
        .from('book-images')
        .getPublicUrl(filePath)

      console.log('Public URL:', data.publicUrl)
      return data.publicUrl
    } catch (error) {
      console.error('Error uploading image:', error)

      const errorMessage = error instanceof Error ? error.message : 'Unknown error'
      if (errorMessage.includes('Bucket not found') || errorMessage.includes('bucket')) {
        console.error('❌ STORAGE BUCKET MISSING!')
        console.error('To fix: Run setup-storage.sql in Supabase SQL Editor')
        setError('Storage bucket not configured. Run setup-storage.sql in Supabase. Book will be updated without image.')
      } else {
        setError(`Image upload failed: ${errorMessage}. Book will be updated without image.`)
      }

      return null
    }
  }

  const onSubmit = async (data: EditBookFormData) => {
    if (!book || !user) return

    setError('')
    setLoading(true)

    try {
      console.log('Starting book update...')

      let finalImageUrl: string | null = book.image_url || null // Keep existing image by default

      // Handle image updates
      if (!keepExistingImage) {
        if (imageFile) {
          console.log('Uploading new image...')
          const newImageUrl = await uploadImage(imageFile)
          if (newImageUrl) {
            finalImageUrl = newImageUrl
            console.log('✅ New image uploaded:', finalImageUrl)
          } else {
            console.log('Image upload failed, keeping existing image')
          }
        } else {
          // Remove existing image
          finalImageUrl = null
          console.log('Removing existing image')
        }
      }

      // Update book in database
      console.log('Updating book in database...')
      const { error: updateError } = await supabase
        .from('books')
        .update({
          title: data.title,
          author: data.author,
          genre: data.genre,
          condition: data.condition,
          price: data.price,
          description: data.description || null,
          image_url: finalImageUrl,
          updated_at: new Date().toISOString(),
        })
        .eq('id', book.id)
        .eq('owner_id', user.id) // Extra security check

      if (updateError) {
        console.error('Database update error:', updateError)
        throw updateError
      }

      console.log('✅ Book updated successfully!')
      navigate(`/books/${book.id}`)
    } catch (error) {
      console.error('Error updating book:', error)
      const errorMessage = error instanceof Error ? error.message : 'Failed to update book. Please try again.'
      setError(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  if (fetchLoading) {
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
          <span className="ml-2 text-gray-600">Loading book details...</span>
        </div>
      </div>
    )
  }

  if (error && !book) {
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-red-50 border border-red-200 rounded-md p-4">
          <p className="text-red-700">{error}</p>
        </div>
        <button
          onClick={() => navigate('/my-books')}
          className="mt-4 inline-flex items-center px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to My Books
        </button>
      </div>
    )
  }

  if (!book) {
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <p className="text-gray-600">Book not found.</p>
        <button
          onClick={() => navigate('/my-books')}
          className="mt-4 inline-flex items-center px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to My Books
        </button>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center mb-8">
        <button
          onClick={() => navigate(`/books/${book.id}`)}
          className="inline-flex items-center px-3 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 mr-4"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back
        </button>
        <h1 className="text-3xl font-bold text-gray-900">Edit Book</h1>
      </div>

      <div className="bg-white rounded-lg shadow-lg p-8">
        {error && (
          <div className="mb-6 rounded-md bg-red-50 p-4">
            <div className="text-sm text-red-700">{error}</div>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Image Upload */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Book Image
            </label>
            {!imagePreview ? (
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                <Upload className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-sm text-gray-600 mb-2">Upload a new image for your book</p>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="block mx-auto text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
                />
              </div>
            ) : (
              <div className="relative">
                <img
                  src={imagePreview}
                  alt="Book preview"
                  className="w-full h-64 object-cover rounded-lg"
                />
                <button
                  type="button"
                  onClick={removeImage}
                  className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full hover:bg-red-600"
                >
                  <X className="h-4 w-4" />
                </button>
                <div className="mt-2 flex items-center space-x-4">
                  <button
                    type="button"
                    onClick={() => document.querySelector<HTMLInputElement>('input[type="file"]')?.click()}
                    className="text-sm text-indigo-600 hover:text-indigo-500"
                  >
                    Change image
                  </button>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="hidden"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Title */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Book Title *
            </label>
            <input
              {...register('title', { required: 'Title is required' })}
              type="text"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="Enter the book title"
            />
            {errors.title && (
              <p className="mt-1 text-sm text-red-600">{errors.title.message}</p>
            )}
          </div>

          {/* Author */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Author *
            </label>
            <input
              {...register('author', { required: 'Author is required' })}
              type="text"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="Enter the author's name"
            />
            {errors.author && (
              <p className="mt-1 text-sm text-red-600">{errors.author.message}</p>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Genre */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Genre *
              </label>
              <select
                {...register('genre', { required: 'Genre is required' })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="">Select a genre</option>
                {GENRES.map((genre) => (
                  <option key={genre} value={genre}>
                    {genre}
                  </option>
                ))}
              </select>
              {errors.genre && (
                <p className="mt-1 text-sm text-red-600">{errors.genre.message}</p>
              )}
            </div>

            {/* Condition */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Condition *
              </label>
              <select
                {...register('condition', { required: 'Condition is required' })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="">Select condition</option>
                <option value="new">New</option>
                <option value="like-new">Like New</option>
                <option value="good">Good</option>
                <option value="fair">Fair</option>
                <option value="poor">Poor</option>
              </select>
              {errors.condition && (
                <p className="mt-1 text-sm text-red-600">{errors.condition.message}</p>
              )}
            </div>
          </div>

          {/* Price */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Price (₹) *
            </label>
            <input
              {...register('price', {
                required: 'Price is required',
                min: { value: 0.01, message: 'Price must be greater than 0' },
                valueAsNumber: true,
              })}
              type="number"
              step="0.01"
              min="0.01"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="0.00"
            />
            {errors.price && (
              <p className="mt-1 text-sm text-red-600">{errors.price.message}</p>
            )}
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Description (Optional)
            </label>
            <textarea
              {...register('description')}
              rows={4}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="Describe the book's condition, any notes, or additional details..."
            />
          </div>

          {/* Submit Button */}
          <div className="flex justify-end space-x-4">
            <button
              type="button"
              onClick={() => navigate(`/books/${book.id}`)}
              className="px-6 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Updating...' : 'Update Book'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}