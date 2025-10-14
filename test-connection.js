// Simple Supabase connection test
import { supabase } from './src/lib/supabase.js'

async function testConnection() {
  console.log('Testing Supabase connection...')
  
  try {
    // Test basic connection
    const { data, error } = await supabase.auth.getSession()
    
    if (error) {
      console.error('❌ Auth connection failed:', error)
      return false
    }
    
    console.log('✅ Supabase Auth connected successfully')
    console.log('Current session:', data.session ? 'User logged in' : 'No user')
    
    // Test database connection
    const { data: testData, error: dbError } = await supabase
      .from('profiles')
      .select('count')
      .limit(1)
    
    if (dbError) {
      console.error('❌ Database connection failed:', dbError)
      return false
    }
    
    console.log('✅ Database connected successfully')
    return true
    
  } catch (error) {
    console.error('❌ Connection test failed:', error)
    return false
  }
}

testConnection()