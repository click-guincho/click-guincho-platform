import React from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle, Route, Clock, Receipt as ReceiptIcon, Star } from 'lucide-react';

export default function Receipt() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col max-w-md mx-auto">
      <div className="bg-orange-50/50 p-6 flex flex-col items-center text-center border-b border-orange-100">
        <div className="bg-orange-500 text-white rounded-full p-3 mb-4 shadow-lg shadow-orange-500/30">
          <CheckCircle className="w-10 h-10" />
        </div>
        <h1 className="text-orange-500 text-2xl font-bold">Serviço Concluído!</h1>
        <p className="text-slate-600 text-sm mt-2">Obrigado por usar o Click-Guincho.</p>
      </div>

      <div className="grid grid-cols-3 gap-3 p-4">
        <div className="flex flex-col items-center gap-1 rounded-xl p-4 bg-white shadow-sm border border-slate-100">
          <Route className="text-orange-500 w-6 h-6" />
          <p className="text-slate-500 text-xs font-medium uppercase tracking-wider mt-2">Distância</p>
          <p className="text-slate-900 text-lg font-bold">15 km</p>
        </div>
        <div className="flex flex-col items-center gap-1 rounded-xl p-4 bg-white shadow-sm border border-slate-100">
          <Clock className="text-orange-500 w-6 h-6" />
          <p className="text-slate-500 text-xs font-medium uppercase tracking-wider mt-2">Tempo</p>
          <p className="text-slate-900 text-lg font-bold">24 min</p>
        </div>
        <div className="flex flex-col items-center gap-1 rounded-xl p-4 bg-white shadow-sm border border-slate-100">
          <ReceiptIcon className="text-orange-500 w-6 h-6" />
          <p className="text-slate-500 text-xs font-medium uppercase tracking-wider mt-2">Total</p>
          <p className="text-slate-900 text-lg font-bold">R$ 180</p>
        </div>
      </div>

      <div className="p-4 mt-4">
        <h3 className="text-slate-900 text-lg font-bold mb-4 text-center">Como foi o atendimento?</h3>
        <div className="flex justify-center gap-2 mb-6">
          {[1, 2, 3, 4, 5].map((star) => (
            <Star key={star} className={`w-10 h-10 ${star <= 4 ? 'text-orange-500 fill-orange-500' : 'text-slate-300'}`} />
          ))}
        </div>
      </div>

      <div className="mt-auto p-4 space-y-3">
        <button 
          onClick={() => navigate('/client')}
          className="w-full rounded-xl bg-orange-500 p-4 text-white font-bold text-lg shadow-lg hover:bg-orange-600 transition-colors"
        >
          VOLTAR AO MAPA
        </button>
      </div>
    </div>
  );
}
