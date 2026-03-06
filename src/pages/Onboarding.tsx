import React, { useState } from 'react';
import { supabase } from '../lib/supabase';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { User, Truck, Upload } from 'lucide-react';

export default function Onboarding() {
  const { session } = useAuth();
  const navigate = useNavigate();
  const [type, setType] = useState<'client' | 'driver' | null>(null);
  const [loading, setLoading] = useState(false);
  const [name, setName] = useState('');
  const [cnh, setCnh] = useState<File | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session?.user?.id || !type) return;
    
    setLoading(true);
    try {
      let cnhUrl = null;
      if (type === 'driver' && cnh) {
        cnhUrl = 'mock-url';
      }

      const { error } = await supabase.from('profiles').upsert({
        id: session.user.id,
        full_name: name,
        user_type: type,
        cnh_url: cnhUrl,
        updated_at: new Date().toISOString(),
      });

      if (error) throw error;

      navigate(type === 'driver' ? '/driver' : '/client');
    } catch (err) {
      console.error(err);
      alert('Erro ao salvar perfil');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8">
        <h1 className="text-2xl font-bold text-slate-900 text-center mb-6">Complete seu perfil</h1>
        
        {!type ? (
          <div className="space-y-4">
            <p className="text-slate-600 text-center mb-4">Como você deseja usar o Click-Guincho?</p>
            <button
              onClick={() => setType('client')}
              className="w-full flex items-center gap-4 p-4 rounded-xl border-2 border-slate-100 hover:border-orange-500 hover:bg-orange-50 transition-all"
            >
              <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center text-orange-500">
                <User />
              </div>
              <div className="text-left">
                <h3 className="font-bold text-slate-900">Sou Cliente</h3>
                <p className="text-sm text-slate-500">Preciso de um guincho</p>
              </div>
            </button>
            
            <button
              onClick={() => setType('driver')}
              className="w-full flex items-center gap-4 p-4 rounded-xl border-2 border-slate-100 hover:border-orange-500 hover:bg-orange-50 transition-all"
            >
              <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center text-orange-500">
                <Truck />
              </div>
              <div className="text-left">
                <h3 className="font-bold text-slate-900">Sou Guincheiro</h3>
                <p className="text-sm text-slate-500">Quero prestar serviços</p>
              </div>
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Nome Completo</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-orange-500 focus:ring-2 focus:ring-orange-200 outline-none"
                required
              />
            </div>

            {type === 'driver' && (
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Foto da CNH</label>
                <div className="border-2 border-dashed border-slate-300 rounded-xl p-6 flex flex-col items-center justify-center text-slate-500 hover:bg-slate-50 hover:border-orange-500 transition-colors cursor-pointer relative">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setCnh(e.target.files?.[0] || null)}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    required
                  />
                  <Upload className="w-8 h-8 mb-2 text-slate-400" />
                  <span className="text-sm text-center">
                    {cnh ? cnh.name : 'Toque para enviar foto da CNH'}
                  </span>
                </div>
              </div>
            )}

            <div className="pt-4 flex gap-3">
              <button
                type="button"
                onClick={() => setType(null)}
                className="flex-1 py-3 rounded-xl border border-slate-200 text-slate-600 font-medium hover:bg-slate-50"
              >
                Voltar
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex-1 bg-orange-500 hover:bg-orange-600 text-white font-bold py-3 rounded-xl transition-colors disabled:opacity-70"
              >
                {loading ? 'Salvando...' : 'Concluir'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
