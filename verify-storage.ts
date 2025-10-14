// Run this in your browser console or as a Node script to verify storage setup
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY

const supabase = createClient(supabaseUrl, supabaseKey)

async function verifyStorage() {
  try {
    // Check if bucket exists
    const { data: buckets, error: bucketsError } = await supabase.storage.listBuckets()
    
    if (bucketsError) {
      console.error('Error listing buckets:', bucketsError)
      return
    }

    console.log('Available buckets:', buckets)
    
    const bookImagesBucket = buckets?.find(b => b.name === 'book-images')
    
    if (!bookImagesBucket) {
      console.error('❌ book-images bucket NOT found!')
      console.log('Please run the setup-storage.sql script in Supabase SQL Editor')
      return
    }

    console.log('✅ book-images bucket exists:', bookImagesBucket)

    // Try listing files (should work if bucket exists)
    const { data: files, error: listError } = await supabase.storage
      .from('book-images')
      .list()

    if (listError) {
      console.error('Error listing files:', listError)
    } else {
      console.log('✅ Can list files in bucket. Files:', files?.length || 0)
    }

    // Test upload with a small file
    console.log('\nTo test upload, try uploading a small image through the UI and check the console logs.')

  } catch (error) {
    console.error('Verification failed:', error)
  }
}

verifyStorage()
