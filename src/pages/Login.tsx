import React, { useState } from 'react'
import { supabase } from '../lib/supabase'
import { useNavigate } from 'react-router-dom'
import { Truck, Phone, Key } from 'lucide-react'

export default function Login() {
  const [phone, setPhone] = useState('')
  const [otp, setOtp] = useState('')
  const [step, setStep] = useState<'phone' | 'otp'>('phone')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  // LOGIN COM GOOGLE
  const loginGoogle = async () => {
  const { error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: `${window.location.origin}/auth/callback`
    }
  })

  if (error) {
    setError('Erro ao entrar com Google')
  }
}

  // ENVIO DE SMS
  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const { error } = await supabase.auth.signInWithOtp({
        phone
      })

      if (error) throw error

      setStep('otp')

    } catch (err: any) {
      setError(err.message || 'Erro ao enviar código')
    } finally {
      setLoading(false)
    }
  }

  // VERIFICAR CÓDIGO
  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const { data, error } = await supabase.auth.verifyOtp({
        phone,
        token: otp,
        type: 'sms'
      })

      if (error) throw error

      const { data: profile } = await supabase
        .from('profiles')
        .select('user_type')
        .eq('id', data.user?.id)
        .single()

      if (!profile?.user_type) {
        navigate('/onboarding')
      } else if (profile.user_type === 'driver') {
        navigate('/driver')
      } else {
        navigate('/client')
      }

    } catch (err: any) {
      setError(err.message || 'Código inválido')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-orange-50 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8">

        <div className="flex flex-col items-center mb-8">
          <div className="w-16 h-16 bg-orange-500 rounded-full flex items-center justify-center mb-4">
            <Truck className="text-white w-8 h-8" />
          </div>

          <h1 className="text-2xl font-bold text-slate-900">
            Click-Guincho
          </h1>

          <p className="text-slate-500 text-center mt-2">
            O socorro que você precisa, onde você estiver.
          </p>
        </div>

        {error && (
          <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm mb-4 text-center">
            {error}
          </div>
        )}

        {step === 'phone' ? (

          <form onSubmit={handleSendOtp} className="space-y-4">

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Número de Celular
              </label>

              <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />

                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+55 (11) 99999-9999"
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 focus:border-orange-500 focus:ring-2 focus:ring-orange-200 outline-none transition-all"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-orange-500 hover:bg-orange-600 text-white font-bold py-3 rounded-xl transition-colors disabled:opacity-70"
            >
              {loading ? 'Enviando...' : 'Receber Código'}
            </button>

          </form>

        ) : (

          <form onSubmit={handleVerifyOtp} className="space-y-4">

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Código de Verificação
              </label>

              <div className="relative">
                <Key className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />

                <input
                  type="text"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  placeholder="000000"
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 focus:border-orange-500 focus:ring-2 focus:ring-orange-200 outline-none transition-all text-center tracking-widest text-lg font-mono"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-orange-500 hover:bg-orange-600 text-white font-bold py-3 rounded-xl transition-colors disabled:opacity-70"
            >
              {loading ? 'Verificando...' : 'Entrar'}
            </button>

            <button
              type="button"
              onClick={() => setStep('phone')}
              className="w-full text-slate-500 text-sm hover:text-orange-500 transition-colors"
            >
              Voltar
            </button>

          </form>

        )}

        {/* BOTÃO GOOGLE */}

        <div className="mt-6">

          <button
            onClick={loginGoogle}
            className="w-full border border-slate-200 hover:bg-slate-50 font-medium py-3 rounded-xl transition flex items-center justify-center gap-2"
          >
            <img
              src="https://www.svgrepo.com/show/475656/google-color.svg"
              className="w-5 h-5"
            />

            Entrar com Google
          </button>

        </div>

      </div>
    </div>
  )
}