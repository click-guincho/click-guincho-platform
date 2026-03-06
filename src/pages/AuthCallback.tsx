import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'

export default function AuthCallback() {
  const navigate = useNavigate()

  useEffect(() => {
    const saveProfile = async () => {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session?.user) { navigate('/login'); return }

      const user = session.user
      await supabase.from('profiles').upsert({
        id:         user.id,
        name:       user.user_metadata?.name ?? null,
        full_name:  user.user_metadata?.full_name ?? null,
        avatar_url: user.user_metadata?.avatar_url ?? null,
      }, { onConflict: 'id', ignoreDuplicates: true })

      const { data: profile } = await supabase
        .from('profiles').select('user_type').eq('id', user.id).single()

      if (!profile?.user_type) navigate('/onboarding')
      else if (profile.user_type === 'driver') navigate('/driver')
      else navigate('/client')
    }
    saveProfile()
  }, [navigate])

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="flex flex-col items-center gap-3">
        <div className="w-10 h-10 border-4 border-orange-200 border-t-orange-500 rounded-full animate-spin" />
        <p className="text-slate-600 font-medium">Entrando…</p>
      </div>
    </div>
  )
}
