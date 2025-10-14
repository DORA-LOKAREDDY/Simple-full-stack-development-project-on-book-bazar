import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { supabase } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'
import { Upload, X } from 'lucide-react'

interface CreateBookFormData {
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

export const CreateBookPage: React.FC = () => {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string>('')
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string>('')

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CreateBookFormData>()

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      console.log('Image selected:', file.name, file.type, file.size)
      setImageFile(file)
      
      // Create preview
      const reader = new FileReader()
      reader.onloadend = () => {
        console.log('Image preview created')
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
    setImagePreview('')
  }

  const uploadImage = async (file: File): Promise<string | null> => {
    try {
      console.log('Starting image upload:', file.name, file.type, file.size)
      
      const fileExt = file.name.split('.').pop()
      const fileName = `${crypto.randomUUID()}.${fileExt}`
      const filePath = `${fileName}` // Changed: removed 'book-images/' prefix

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
      
      // Provide specific error message based on error type
      const errorMessage = error instanceof Error ? error.message : 'Unknown error'
      if (errorMessage.includes('Bucket not found') || errorMessage.includes('bucket')) {
        console.error('❌ STORAGE BUCKET MISSING!')
        console.error('To fix: Run setup-storage.sql in Supabase SQL Editor')
        console.error('Or: Create "book-images" bucket manually in Supabase Dashboard > Storage')
        setError('Storage bucket not configured. Run setup-storage.sql in Supabase. Book will be created without image.')
      } else {
        setError(`Image upload failed: ${errorMessage}. Book will be created without image.`)
      }
      
      return null
    }
  }

  const ensureProfileExists = async () => {
    if (!user) return false

    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('id')
        .eq('id', user.id)
        .maybeSingle()

      if (error && error.code !== 'PGRST116') {
        throw error
      }

      if (!data) {
        const { error: insertError } = await supabase.from('profiles').insert({
          id: user.id,
          name: user.user_metadata?.name || user.email?.split('@')[0] || 'User',
          email: user.email ?? '',
        })

        if (insertError) throw insertError
      }

      return true
    } catch (profileError) {
      console.error('Error ensuring profile exists:', profileError)
      const errorMessage = profileError instanceof Error ? profileError.message : 'Failed to verify your profile. Please try again.'
      setError(errorMessage)
      return false
    }
  }

  const onSubmit = async (data: CreateBookFormData) => {
    if (!user) return

    setError('')
    setLoading(true)

    try {
      console.log('Starting book creation...')
      
      // Step 1: Ensure profile exists
      console.log('Step 1: Checking profile...')
      const profileReady = await ensureProfileExists()
      if (!profileReady) {
        console.error('Profile check failed')
        return
      }
      console.log('✅ Profile ready')

      // Step 2: Upload image if provided
      let imageUrl = null
      if (imageFile) {
        console.log('Step 2: Uploading image...')
        imageUrl = await uploadImage(imageFile)
        
        // If upload failed, warn user but allow them to continue without image
        if (!imageUrl) {
          console.error('Image upload failed, continuing without image')
          setError('⚠️ Image upload failed (bucket may not exist). Book will be created WITHOUT image. See console for details.')
          // Continue anyway - book can be created without image
          imageUrl = null
        } else {
          console.log('✅ Image uploaded:', imageUrl)
        }
      } else {
        console.log('Step 2: No image to upload')
      }

      // Step 3: Insert book into database
      console.log('Step 3: Inserting book into database...')
      const { error: insertError } = await supabase
        .from('books')
        .insert([
          {
            title: data.title,
            author: data.author,
            genre: data.genre,
            condition: data.condition,
            price: data.price,
            description: data.description || null,
            image_url: imageUrl,
            owner_id: user.id,
          },
        ])

      if (insertError) {
        console.error('Database insert error:', insertError)
        throw insertError
      }

      console.log('✅ Book created successfully!')
      console.log('Redirecting to My Books page...')
      navigate('/my-books')
    } catch (error) {
      console.error('Error creating book:', error)
      const errorMessage = error instanceof Error ? error.message : 'Failed to create book. Please try again.'
      setError(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="bg-white rounded-lg shadow-lg p-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">List a New Book</h1>

        {error && (
          <div className="mb-6 rounded-md bg-red-50 p-4">
            <div className="text-sm text-red-700">{error}</div>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Image Upload */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Book Image (Optional)
            </label>
            {!imagePreview ? (
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                <Upload className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-sm text-gray-600 mb-2">Upload an image of your book</p>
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
              onClick={() => navigate('/')}
              className="px-6 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Creating...' : 'List Book'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}