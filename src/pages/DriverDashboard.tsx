import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { useGeolocation } from '../hooks/useGeolocation';
import { Wrench, Car, MapPin } from 'lucide-react';

export default function DriverDashboard() {
  const { session } = useAuth();
  const navigate = useNavigate();
  const [isOnline, setIsOnline] = useState(true);
  const { location } = useGeolocation(session?.user?.id, isOnline);
  const [pendingRides, setPendingRides] = useState<any[]>([]);

  useEffect(() => {
    if (!isOnline) {
      setPendingRides([]);
      return;
    }

    const fetchRides = async () => {
      const { data } = await supabase
        .from('rides')
        .select('*')
        .eq('status', 'pending')
        .order('created_at', { ascending: false })
        .limit(5);
      if (data) setPendingRides(data);
    };
    fetchRides();

    const channel = supabase
      .channel('public:rides')
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'rides',
        filter: 'status=eq.pending',
      }, (payload) => {
        setPendingRides(prev => [payload.new as any, ...prev]);
      })
      .on('postgres_changes', {
        event: 'UPDATE',
        schema: 'public',
        table: 'rides',
      }, (payload) => {
        if ((payload.new as any).status !== 'pending') {
          setPendingRides(prev => prev.filter(r => r.id !== (payload.new as any).id));
        }
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [isOnline]);

  const handleAcceptRide = async (rideId: string) => {
    try {
      const { data, error } = await supabase
        .from('rides')
        .update({ status: 'accepted', driver_id: session?.user?.id })
        .eq('id', rideId)
        .eq('status', 'pending')
        .select()
        .single();

      if (error) throw error;
      if (data) {
        navigate(`/ride/${rideId}`);
      }
    } catch (err) {
      alert('Esta corrida já foi aceita por outro guincheiro ou ocorreu um erro.');
      setPendingRides(prev => prev.filter(r => r.id !== rideId));
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-24">
      <header className="sticky top-0 z-50 bg-white border-b border-slate-200 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-orange-500 flex items-center justify-center text-white">
            <Wrench className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-bold text-lg leading-none">Click-Guincho Pro</h1>
            <p className="text-xs text-slate-500">ID: #{session?.user?.id?.substring(0,6).toUpperCase()}</p>
          </div>
        </div>
      </header>

      <main className="max-w-md mx-auto">
        <div className="p-4">
          <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-200 flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold flex items-center gap-2">
                Status: <span className={isOnline ? "text-green-500" : "text-slate-400"}>{isOnline ? 'Online' : 'Offline'}</span>
              </h2>
              <p className="text-sm text-slate-500">{isOnline ? 'Pronto para receber chamados' : 'Você está invisível'}</p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input type="checkbox" className="sr-only peer" checked={isOnline} onChange={(e) => setIsOnline(e.target.checked)} />
              <div className="w-14 h-8 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[4px] after:left-[4px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-green-500"></div>
            </label>
          </div>
        </div>

        <div className="px-4 flex gap-3 mb-6">
          <div className="flex-1 bg-orange-50 p-4 rounded-xl border border-orange-100">
            <p className="text-xs font-medium text-orange-600 uppercase tracking-wider">Corridas Hoje</p>
            <p className="text-2xl font-bold">0</p>
          </div>
          <div className="flex-1 bg-green-50 p-4 rounded-xl border border-green-100">
            <p className="text-xs font-medium text-green-600 uppercase tracking-wider">Ganhos</p>
            <p className="text-2xl font-bold">R$ 0,00</p>
          </div>
        </div>

        {isOnline && (
          <div className="px-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-lg">Chamados em Leilão</h3>
              {pendingRides.length > 0 && (
                <span className="bg-orange-500 text-white text-[10px] px-2 py-0.5 rounded-full animate-pulse">
                  {pendingRides.length} NOVOS
                </span>
              )}
            </div>

            <div className="space-y-4">
              {pendingRides.length === 0 ? (
                <div className="text-center py-8 text-slate-500">
                  <div className="w-12 h-12 border-4 border-slate-200 border-t-orange-500 rounded-full animate-spin mx-auto mb-4"></div>
                  Buscando chamados próximos...
                </div>
              ) : (
                pendingRides.map(ride => (
                  <div key={ride.id} className="bg-white border-2 border-orange-200 rounded-xl overflow-hidden shadow-md">
                    <div className="p-4">
                      <div className="flex justify-between items-start mb-3">
                        <div className="flex items-center gap-2 bg-slate-100 px-2 py-1 rounded text-xs font-semibold uppercase">
                          <Car className="w-4 h-4" />
                          {ride.vehicle_type}
                        </div>
                        <div className="text-right">
                          <p className="text-xs text-slate-500">Valor Estimado</p>
                          <p className="text-lg font-bold text-green-600">R$ 150,00</p>
                        </div>
                      </div>
                      
                      <div className="space-y-2 mb-4">
                        <div className="flex items-start gap-2">
                          <MapPin className="text-slate-400 w-4 h-4 mt-0.5" />
                          <p className="text-sm text-slate-600 line-clamp-2">
                            Localização do cliente: {ride.pickup_location}
                          </p>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <button 
                          onClick={() => setPendingRides(prev => prev.filter(r => r.id !== ride.id))}
                          className="bg-slate-100 text-slate-700 py-3 rounded-lg font-bold text-sm hover:bg-slate-200 transition-colors uppercase"
                        >
                          Recusar
                        </button>
                        <button 
                          onClick={() => handleAcceptRide(ride.id)}
                          className="bg-green-500 text-white py-3 rounded-lg font-bold text-sm hover:bg-green-600 transition-colors shadow-lg shadow-green-500/20 uppercase"
                        >
                          Aceitar Corrida
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
