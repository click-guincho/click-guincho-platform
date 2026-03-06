import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { useGeolocation } from '../hooks/useGeolocation';
import Map from '../components/Map';
import { Menu, Navigation, Car, Bike, Truck, Bus, AlertTriangle } from 'lucide-react';

export default function ClientDashboard() {
  const { session } = useAuth();
  const navigate = useNavigate();
  const { location } = useGeolocation(session?.user?.id, true);
  const [requesting, setRequesting] = useState(false);
  const [vehicleType, setVehicleType] = useState('car');

  useEffect(() => {
    if (!session?.user?.id) return;

    const channel = supabase
      .channel('public:rides')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'rides',
        filter: `client_id=eq.${session.user.id}`,
      }, (payload) => {
        if (payload.new && (payload.new as any).status === 'accepted' || (payload.new as any).status === 'in_progress') {
          navigate(`/ride/${(payload.new as any).id}`);
        }
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [session?.user?.id, navigate]);

  const handleRequestRide = async () => {
    if (!location || !session?.user?.id) return;
    setRequesting(true);
    
    try {
      const { error } = await supabase.from('rides').insert({
        client_id: session.user.id,
        pickup_location: `POINT(${location.lng} ${location.lat})`,
        vehicle_type: vehicleType,
        status: 'pending',
      });

      if (error) throw error;
      
    } catch (err) {
      console.error(err);
      alert('Erro ao solicitar guincho');
      setRequesting(false);
    }
  };

  return (
    <div className="relative h-screen w-full flex flex-col overflow-hidden bg-slate-50">
      <div className="absolute inset-0 z-0 h-[75%] w-full">
        <Map userLocation={location} />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-slate-50 pointer-events-none"></div>
      </div>

      <header className="relative z-10 flex items-center justify-between px-4 pt-6 pointer-events-none">
        <button className="flex h-12 w-12 items-center justify-center rounded-full bg-white/90 shadow-md backdrop-blur-sm pointer-events-auto">
          <Menu className="w-6 h-6 text-slate-800" />
        </button>
        <div className="flex items-center gap-1.5 rounded-full bg-blue-600 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-white shadow-sm">
          <Navigation className="w-3 h-3" />
          Usando GPS
        </div>
        <div className="h-12 w-12 rounded-full bg-slate-200 border-2 border-white shadow-md overflow-hidden pointer-events-auto">
          <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${session?.user?.id}`} alt="Avatar" />
        </div>
      </header>

      <div className="flex-1"></div>

      <div className="relative z-10 flex flex-col gap-6 bg-white px-4 pb-8 pt-6 rounded-t-3xl shadow-[0_-10px_25px_-5px_rgba(0,0,0,0.1)]">
        {requesting ? (
          <div className="flex flex-col items-center justify-center py-8">
            <div className="w-16 h-16 border-4 border-orange-200 border-t-orange-500 rounded-full animate-spin mb-4"></div>
            <h3 className="text-xl font-bold text-slate-900">Buscando guincheiros...</h3>
            <p className="text-slate-500">Conectando com parceiros próximos</p>
            <button 
              onClick={() => setRequesting(false)}
              className="mt-6 text-slate-500 hover:text-red-500 font-medium"
            >
              Cancelar Busca
            </button>
          </div>
        ) : (
          <>
            <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
              {[
                { id: 'car', icon: Car, label: 'Carro' },
                { id: 'moto', icon: Bike, label: 'Moto' },
                { id: 'truck', icon: Truck, label: 'Caminhão' },
                { id: 'bus', icon: Bus, label: 'Ônibus' },
              ].map(v => (
                <button
                  key={v.id}
                  onClick={() => setVehicleType(v.id)}
                  className={`flex h-10 shrink-0 items-center justify-center gap-x-2 rounded-xl px-4 transition-colors ${
                    vehicleType === v.id 
                      ? 'bg-orange-500 text-white shadow-sm' 
                      : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <v.icon className={`w-5 h-5 ${vehicleType === v.id ? 'text-white' : 'text-orange-500'}`} />
                  <span className="text-sm font-semibold">{v.label}</span>
                </button>
              ))}
            </div>

            <div className="flex flex-col gap-4">
              <div className="flex items-center gap-3 rounded-xl bg-slate-100 p-4 border border-slate-200">
                <Navigation className="text-blue-600 w-5 h-5" />
                <div className="flex flex-col">
                  <p className="text-[10px] font-bold text-slate-500 uppercase">Sua localização atual</p>
                  <p className="text-sm font-medium truncate">
                    {location ? `${location.lat.toFixed(4)}, ${location.lng.toFixed(4)}` : 'Obtendo localização...'}
                  </p>
                </div>
              </div>

              <button 
                onClick={handleRequestRide}
                disabled={!location}
                className="relative flex w-full cursor-pointer items-center justify-center gap-3 overflow-hidden rounded-2xl h-16 bg-orange-500 text-white shadow-lg transition-transform active:scale-[0.98] disabled:opacity-50"
              >
                <AlertTriangle className="w-6 h-6" />
                <span className="text-lg font-black leading-tight tracking-tight">PRECISO DE GUINCHO AGORA</span>
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
