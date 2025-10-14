import { useState } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'
import { CheckCircle, XCircle, AlertCircle, RefreshCw } from 'lucide-react'

interface StorageBucket {
  id: string
  name: string
  public: boolean
}

interface VerificationResults {
  bucketsFound: boolean
  bookImagesBucket: boolean
  canList: boolean
  canUpload: boolean | null
  error: string | null
  buckets: StorageBucket[]
}

export default function VerifyStoragePage() {
  const { user } = useAuth()
  const [checking, setChecking] = useState(false)
  const [results, setResults] = useState<VerificationResults | null>(null)

  const verifyStorage = async () => {
    setChecking(true)
    setResults(null)

    try {
      console.log('🔍 Starting storage verification...')

      // Step 1: List all buckets
      const { data: buckets, error: bucketsError } = await supabase.storage.listBuckets()

      console.log('Buckets result:', { buckets, bucketsError })

      if (bucketsError) {
        setResults({
          bucketsFound: false,
          bookImagesBucket: false,
          canList: false,
          canUpload: null,
          error: bucketsError.message,
          buckets: [],
        })
        return
      }

      const bookImagesBucket = buckets?.find((b) => b.name === 'book-images')

      // Step 2: Try to list files in the bucket
      let canList = false
      if (bookImagesBucket) {
        const { error: listError } = await supabase.storage.from('book-images').list()
        canList = !listError
        console.log('Can list files:', canList, listError)
      }

      // Step 3: Try to upload a test file (only if authenticated)
      let canUpload: boolean | null = null

      if (bookImagesBucket && user) {
        const testFile = new Blob(['test'], { type: 'text/plain' })
        const testFileName = `test-${Date.now()}.txt`

        const { error: uploadError } = await supabase.storage
          .from('book-images')
          .upload(testFileName, testFile)

        canUpload = !uploadError
        console.log('Can upload:', canUpload, uploadError)

        // Clean up test file if upload succeeded
        if (!uploadError) {
          await supabase.storage.from('book-images').remove([testFileName])
          console.log('Test file cleaned up')
        }
      }

      setResults({
        bucketsFound: !!buckets && buckets.length > 0,
        bookImagesBucket: !!bookImagesBucket,
        canList,
        canUpload,
        error: null,
        buckets: buckets || [],
      })
    } catch (error) {
      console.error('Verification error:', error)
      setResults({
        bucketsFound: false,
        bookImagesBucket: false,
        canList: false,
        canUpload: null,
        error: error instanceof Error ? error.message : 'An error occurred during verification',
        buckets: [],
      })
    } finally {
      setChecking(false)
    }
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="bg-white rounded-lg shadow-lg p-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-4">Storage Verification</h1>
        <p className="text-gray-600 mb-6">
          Check if your Supabase storage bucket is properly configured.
        </p>

        <button
          onClick={verifyStorage}
          disabled={checking}
          className="flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <RefreshCw className={`h-5 w-5 ${checking ? 'animate-spin' : ''}`} />
          {checking ? 'Checking...' : 'Verify Storage'}
        </button>

        {results && (
          <div className="mt-8 space-y-4">
            {/* Overall Status */}
            <div
              className={`p-4 rounded-lg ${
                results.bookImagesBucket && results.canList
                  ? 'bg-green-50 border border-green-200'
                  : 'bg-red-50 border border-red-200'
              }`}
            >
              <div className="flex items-center gap-2">
                {results.bookImagesBucket && results.canList ? (
                  <>
                    <CheckCircle className="h-6 w-6 text-green-600" />
                    <span className="text-green-800 font-semibold">
                      ✅ Storage is properly configured!
                    </span>
                  </>
                ) : (
                  <>
                    <XCircle className="h-6 w-6 text-red-600" />
                    <span className="text-red-800 font-semibold">
                      ❌ Storage needs configuration
                    </span>
                  </>
                )}
              </div>
            </div>

            {/* Detailed Results */}
            <div className="space-y-3">
              {/* Buckets Found */}
              <div className="flex items-center gap-2">
                {results.bucketsFound ? (
                  <CheckCircle className="h-5 w-5 text-green-600" />
                ) : (
                  <XCircle className="h-5 w-5 text-red-600" />
                )}
                <span className="text-gray-700">
                  Storage buckets found: {results.buckets.length}
                </span>
              </div>

              {/* Book Images Bucket */}
              <div className="flex items-center gap-2">
                {results.bookImagesBucket ? (
                  <CheckCircle className="h-5 w-5 text-green-600" />
                ) : (
                  <XCircle className="h-5 w-5 text-red-600" />
                )}
                <span className="text-gray-700">
                  "book-images" bucket exists: {results.bookImagesBucket ? 'Yes' : 'No'}
                </span>
              </div>

              {/* Can List Files */}
              <div className="flex items-center gap-2">
                {results.canList ? (
                  <CheckCircle className="h-5 w-5 text-green-600" />
                ) : (
                  <XCircle className="h-5 w-5 text-red-600" />
                )}
                <span className="text-gray-700">
                  Can list files: {results.canList ? 'Yes' : 'No'}
                </span>
              </div>

              {/* Can Upload */}
              {results.canUpload !== null && (
                <div className="flex items-center gap-2">
                  {results.canUpload ? (
                    <CheckCircle className="h-5 w-5 text-green-600" />
                  ) : (
                    <XCircle className="h-5 w-5 text-red-600" />
                  )}
                  <span className="text-gray-700">
                    Can upload files: {results.canUpload ? 'Yes' : 'No'}
                  </span>
                </div>
              )}
            </div>

            {/* Buckets List */}
            {results.buckets.length > 0 && (
              <div className="mt-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-3">
                  Available Buckets:
                </h3>
                <div className="bg-gray-50 rounded-lg p-4">
                  {results.buckets.map((bucket) => (
                    <div
                      key={bucket.id}
                      className="flex items-center justify-between py-2"
                    >
                      <span className="font-mono text-sm">{bucket.name}</span>
                      <span
                        className={`text-xs px-2 py-1 rounded ${
                          bucket.public
                            ? 'bg-green-100 text-green-800'
                            : 'bg-gray-200 text-gray-800'
                        }`}
                      >
                        {bucket.public ? 'Public' : 'Private'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Error Message */}
            {results.error && (
              <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
                <div className="flex items-start gap-2">
                  <AlertCircle className="h-5 w-5 text-red-600 mt-0.5" />
                  <div>
                    <p className="text-red-800 font-semibold">Error:</p>
                    <p className="text-red-700 text-sm">{results.error}</p>
                  </div>
                </div>
              </div>
            )}

            {/* Instructions if bucket missing */}
            {!results.bookImagesBucket && (
              <div className="mt-6 p-6 bg-blue-50 border border-blue-200 rounded-lg">
                <h3 className="text-lg font-semibold text-blue-900 mb-3">
                  📋 How to Fix:
                </h3>
                <ol className="list-decimal list-inside space-y-2 text-blue-800">
                  <li>Go to your Supabase Dashboard</li>
                  <li>Click on "SQL Editor" in the left sidebar</li>
                  <li>Click "New Query"</li>
                  <li>
                    Copy and paste the contents of{' '}
                    <code className="bg-blue-100 px-2 py-1 rounded">
                      setup-storage.sql
                    </code>
                  </li>
                  <li>Click "Run" or press Ctrl+Enter</li>
                  <li>Come back here and click "Verify Storage" again</li>
                </ol>
              </div>
            )}

            {/* Success message */}
            {results.bookImagesBucket && results.canList && (
              <div className="mt-6 p-6 bg-green-50 border border-green-200 rounded-lg">
                <h3 className="text-lg font-semibold text-green-900 mb-3">
                  🎉 All Set!
                </h3>
                <p className="text-green-800">
                  Your storage bucket is properly configured. You can now upload images when
                  creating books!
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
