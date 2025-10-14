import React, { useState, useEffect, useCallback } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'

export const DebugPage: React.FC = () => {
  const { user, session, loading, isAdmin } = useAuth()
  const [supabaseStatus, setSupabaseStatus] = useState<string>('Checking...')
  const [profileStatus, setProfileStatus] = useState<string>('Checking...')

  const checkProfile = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user?.id)
        .maybeSingle()

      if (error) {
        setProfileStatus(`❌ Error: ${error.message}`)
      } else if (!data) {
        setProfileStatus('⚠️ Profile not found')
      } else {
        setProfileStatus(`✅ Profile exists: ${data.name} (${data.role})`)
      }
    } catch (err) {
      setProfileStatus(`❌ Exception: ${err instanceof Error ? err.message : 'Unknown error'}`)
    }
  }, [user?.id])

  const checkSupabase = useCallback(async () => {
    try {
      const { error } = await supabase.from('books').select('count').limit(1)
      if (error) {
        setSupabaseStatus(`❌ Error: ${error.message}`)
      } else {
        setSupabaseStatus('✅ Connected')
      }
    } catch (err) {
      setSupabaseStatus(`❌ Exception: ${err instanceof Error ? err.message : 'Unknown error'}`)
    }
  }, [])

  useEffect(() => {
    checkSupabase()
    if (user) {
      checkProfile()
    }
  }, [user, checkProfile, checkSupabase])

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="bg-white rounded-lg shadow-lg p-8">
        <h1 className="text-3xl font-bold mb-6">🔍 Debug Information</h1>

        <div className="space-y-6">
          {/* Auth Status */}
          <div className="border-b pb-4">
            <h2 className="text-xl font-semibold mb-3">Authentication Status</h2>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="font-medium">Loading:</span>
                <span className={loading ? 'text-yellow-600' : 'text-green-600'}>
                  {loading ? '⏳ Yes' : '✅ No'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="font-medium">User Logged In:</span>
                <span className={user ? 'text-green-600' : 'text-red-600'}>
                  {user ? '✅ Yes' : '❌ No'}
                </span>
              </div>
              {user && (
                <>
                  <div className="flex justify-between">
                    <span className="font-medium">User ID:</span>
                    <span className="font-mono text-xs">{user.id}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-medium">Email:</span>
                    <span>{user.email}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-medium">Is Admin:</span>
                    <span className={isAdmin ? 'text-purple-600' : 'text-gray-600'}>
                      {isAdmin ? '👑 Yes' : '👤 No'}
                    </span>
                  </div>
                </>
              )}
              <div className="flex justify-between">
                <span className="font-medium">Session:</span>
                <span className={session ? 'text-green-600' : 'text-red-600'}>
                  {session ? '✅ Active' : '❌ None'}
                </span>
              </div>
            </div>
          </div>

          {/* Supabase Status */}
          <div className="border-b pb-4">
            <h2 className="text-xl font-semibold mb-3">Supabase Connection</h2>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="font-medium">Database:</span>
                <span>{supabaseStatus}</span>
              </div>
              {user && (
                <div className="flex justify-between">
                  <span className="font-medium">Profile:</span>
                  <span>{profileStatus}</span>
                </div>
              )}
            </div>
          </div>

          {/* Environment */}
          <div className="border-b pb-4">
            <h2 className="text-xl font-semibold mb-3">Environment</h2>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="font-medium">Supabase URL:</span>
                <span className={import.meta.env.VITE_SUPABASE_URL ? 'text-green-600' : 'text-red-600'}>
                  {import.meta.env.VITE_SUPABASE_URL ? '✅ Set' : '❌ Missing'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="font-medium">Supabase Key:</span>
                <span className={import.meta.env.VITE_SUPABASE_ANON_KEY ? 'text-green-600' : 'text-red-600'}>
                  {import.meta.env.VITE_SUPABASE_ANON_KEY ? '✅ Set' : '❌ Missing'}
                </span>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div>
            <h2 className="text-xl font-semibold mb-3">Quick Actions</h2>
            <div className="flex gap-3">
              <button
                onClick={() => window.location.reload()}
                className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
              >
                🔄 Refresh Page
              </button>
              <button
                onClick={() => { checkSupabase(); if (user) checkProfile(); }}
                className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
              >
                🔍 Re-check Status
              </button>
              {user && (
                <button
                  onClick={async () => {
                    await supabase.auth.signOut()
                    window.location.href = '/login'
                  }}
                  className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
                >
                  🚪 Sign Out
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}