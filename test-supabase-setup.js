// Test script to verify Supabase setup
// Run this in browser console on your app or as a Node.js script

import { supabase } from './src/lib/supabase.js'

async function testSupabaseSetup() {
  console.log('🧪 Testing Supabase connection...')
  
  try {
    // Test 1: Check connection
    const { data: connectionTest, error: connectionError } = await supabase
      .from('profiles')
      .select('count')
      .limit(1)
    
    if (connectionError) {
      console.error('❌ Connection failed:', connectionError)
      return
    }
    console.log('✅ Database connection successful')

    // Test 2: Check if tables exist
    const tables = ['profiles', 'books', 'wishlist', 'activity_log']
    for (const table of tables) {
      const { error } = await supabase
        .from(table)
        .select('*')
        .limit(1)
      
      if (error) {
        console.error(`❌ Table '${table}' not found:`, error)
      } else {
        console.log(`✅ Table '${table}' exists`)
      }
    }

    // Test 3: Check storage bucket
    const { data: buckets, error: bucketError } = await supabase.storage.listBuckets()
    
    if (bucketError) {
      console.error('❌ Storage check failed:', bucketError)
    } else {
      const bookImagesBucket = buckets.find(bucket => bucket.name === 'book-images')
      if (bookImagesBucket) {
        console.log('✅ Storage bucket "book-images" exists')
      } else {
        console.error('❌ Storage bucket "book-images" not found')
        console.log('Available buckets:', buckets.map(b => b.name))
      }
    }

    console.log('🎉 Supabase setup test completed!')
    
  } catch (error) {
    console.error('❌ Test failed:', error)
  }
}

// Run the test
testSupabaseSetup()