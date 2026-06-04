'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/components/providers/AuthProvider'

const STEPS = [
  { id: 'interests', title: 'What interests you?' },
  { id: 'goals', title: 'Your goals' },
  { id: 'done', title: "You're ready!" },
]

export default function OnboardingWizard() {
  const { user } = useAuth()
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (!user) return
    const dismissed = localStorage.getItem('onboarding_dismissed')
    if (!dismissed) setOpen(true)
  }, [user])

  if (!open || !user) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="bg-white rounded-2xl p-8 max-w-md w-full mx-4 shadow-2xl">
        <h2 className="text-xl font-bold mb-4">Welcome to Unnati!</h2>
        <p className="text-slate-500 mb-6">Let&apos;s set up your profile to find the best opportunities.</p>
        <button
          onClick={() => { setOpen(false); localStorage.setItem('onboarding_dismissed', 'true') }}
          className="w-full bg-indigo-600 text-white py-3 rounded-xl font-bold hover:bg-indigo-700"
        >
          Get Started
        </button>
        <button
          onClick={() => { setOpen(false); localStorage.setItem('onboarding_dismissed', 'true') }}
          className="w-full text-sm text-slate-400 py-2 mt-2 hover:text-slate-600"
        >
          Skip for now
        </button>
      </div>
    </div>
  )
}
