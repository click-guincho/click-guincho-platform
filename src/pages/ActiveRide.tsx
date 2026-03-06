import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import Map from '../components/Map';
import { Phone, MessageCircle, Navigation, AlertTriangle } from 'lucide-react';

export default function ActiveRide() {
  const { id } = useParams();
  const { session } = useAuth();
  const navigate = useNavigate();
  const [ride, setRide] = useState<any>(null);
  const [isDriver, setIsDriver] = useState(false);

  useEffect(() => {
    const fetchRide = async () => {
      const { data } = await supabase.from('rides').select('*, driver:profiles!driver_id(*), client:profiles!client_id(*)').eq('id', id).single();
      if (data) {
        setRide(data);
        setIsDriver(session?.user?.id === data.driver_id);
      }
    };
    fetchRide();

    const channel = supabase
      .channel(`ride:${id}`)
      .on('postgres_changes', {
        event: 'UPDATE',
        schema: 'public',
        table: 'rides',
        filter: `id=eq.${id}`,
      }, (payload) => {
        setRide((prev: any) => ({ ...prev, ...(payload.new as any) }));
        if ((payload.new as any).status === 'completed' && !isDriver) {
          navigate(`/payment/${id}`);
        }
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [id, session?.user?.id, navigate, isDriver]);

  const updateStatus = async (newStatus: string) => {
    await supabase.from('rides').update({ status: newStatus }).eq('id', id);
    if (newStatus === 'completed') {
      navigate(isDriver ? '/driver' : `/payment/${id}`);
    }
  };

  if (!ride) return <div className="min-h-screen flex items-center justify-center">Carregando...</div>;

  const otherPerson = isDriver ? ride.client : ride.driver;

  return (
    <div className="relative h-screen w-full flex flex-col overflow-hidden bg-slate-50">
      <div className="absolute top-0 left-0 right-0 z-20 p-4">
        <div className="bg-white rounded-xl shadow-xl border border-slate-200 overflow-hidden">
          <div className="p-4 flex items-center justify-between gap-4 border-b border-slate-100">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-slate-200 overflow-hidden border-2 border-orange-500">
                <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${otherPerson?.id}`} alt="Avatar" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 leading-tight">{otherPerson?.full_name || 'Usuário'}</h3>
                <p className="text-xs font-medium text-orange-500 mt-0.5">
                  {isDriver ? 'Cliente' : 'Guincheiro • VW Delivery'}
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              <button className="bg-slate-100 p-2.5 rounded-lg text-slate-700">
                <MessageCircle className="w-5 h-5" />
              </button>
              <button className="bg-orange-500 p-2.5 rounded-lg text-white shadow-lg shadow-orange-500/20">
                <Phone className="w-5 h-5" />
              </button>
            </div>
          </div>
          
          <div className="px-4 py-3 bg-slate-50">
            <div className="flex justify-between items-center mb-4">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-orange-500 animate-pulse"></div>
                <span className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                  {ride.status === 'accepted' ? 'A caminho' : ride.status === 'in_progress' ? 'Rebocando' : 'Finalizado'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="flex-1 relative z-0">
        <Map userLocation={null} />
      </div>

      <div className="bg-white p-4 pb-8 border-t border-slate-200 z-30 shadow-[0_-10px_30px_rgba(0,0,0,0.1)]">
        <div className="flex flex-col gap-4">
          <div className="flex items-start gap-4 p-3 bg-slate-50 rounded-xl border border-slate-100">
            <Navigation className="text-orange-500 w-5 h-5 mt-1" />
            <div className="flex-1">
              <p className="text-xs text-slate-500 font-medium">Localização</p>
              <p className="text-sm font-semibold text-slate-900 truncate">{ride.pickup_location}</p>
            </div>
          </div>

          {isDriver ? (
            <div className="flex gap-3">
              {ride.status === 'accepted' && (
                <button 
                  onClick={() => updateStatus('in_progress')}
                  className="flex-1 bg-blue-600 text-white font-bold py-4 px-4 rounded-xl shadow-lg"
                >
                  INICIAR REBOQUE
                </button>
              )}
              {ride.status === 'in_progress' && (
                <button 
                  onClick={() => updateStatus('completed')}
                  className="flex-1 bg-green-600 text-white font-bold py-4 px-4 rounded-xl shadow-lg"
                >
                  FINALIZAR CORRIDA
                </button>
              )}
            </div>
          ) : (
            <div className="flex gap-3">
              <button className="flex-[1] bg-red-600 text-white font-bold py-4 px-4 rounded-xl flex flex-col items-center justify-center gap-1 shadow-lg">
                <AlertTriangle className="w-5 h-5" />
                <span className="text-[10px] uppercase tracking-widest">SOS</span>
              </button>
              <button className="flex-[3] bg-orange-500 text-white font-bold py-4 px-6 rounded-xl flex items-center justify-center gap-3 shadow-lg">
                AJUDA COM O PEDIDO
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
