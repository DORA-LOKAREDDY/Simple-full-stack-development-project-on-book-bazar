import React, { createContext, useContext, useEffect, useState } from 'react'
import type { User, Session } from '@supabase/supabase-js'
import { supabase } from '../lib/supabase'
import type { AuthContextType } from '../types/auth.types'

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null)
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(true)
  const [isAdmin, setIsAdmin] = useState(false)

  useEffect(() => {
    setLoading(true)
    console.log('Auth: Subscribing to auth state changes.')

    // Get initial session
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      console.log('Auth: Initial session fetch complete.', session)
      setSession(session)
      const currentUser = session?.user ?? null
      setUser(currentUser)
      if (currentUser) {
        await checkAdminStatus(currentUser.id)
      }
      setLoading(false)
    })

    // Listen for future changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (_event, session) => {
        console.log(`Auth: onAuthStateChange event: ${_event}`, session)
        setSession(session)
        const currentUser = session?.user ?? null
        setUser(currentUser)
        if (currentUser) {
          await checkAdminStatus(currentUser.id)
        }
        setLoading(false) // Also set loading to false on auth changes
      }
    )

    return () => {
      console.log('Auth: Unsubscribing from auth state changes.')
      subscription.unsubscribe()
    }
  }, [])

  const checkAdminStatus = async (userId: string) => {
    try {
      console.log(`Auth: Checking admin status for user ${userId}...`)
      const { data: profile, error } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', userId)
        .single()
      
      if (error) {
        console.warn('Auth: Could not fetch profile for admin check:', error)
        setIsAdmin(false)
        return
      }

      const isAdminUser = profile?.role === 'admin'
      console.log(`Auth: Is admin? ${isAdminUser}`)
      setIsAdmin(isAdminUser)
    } catch (error) {
      console.error('Auth: Exception in checkAdminStatus:', error)
      setIsAdmin(false)
    }
  }

  const signUp = async (email: string, password: string, name: string, phone?: string) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          name,
          phone,
        },
      },
    })
    if (error) throw error

    if (data.user) {
      setUser(data.user)
      setSession(data.session)
      await checkAdminStatus(data.user.id)
    }
  }

  const signIn = async (email: string, password: string) => {
    setLoading(true)
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })
      if (error) throw error

      if (data.session && data.user) {
        setSession(data.session)
        setUser(data.user)
        await checkAdminStatus(data.user.id)
      }
    } finally {
      setLoading(false)
    }
  }

  const signOut = async () => {
    const { error } = await supabase.auth.signOut()
    if (error) throw error

    setSession(null)
    setUser(null)
    setIsAdmin(false)
  }

  const value = {
    user,
    session,
    loading,
    signUp,
    signIn,
    signOut,
    isAdmin,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}