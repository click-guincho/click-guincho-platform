import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Lock, CreditCard, ArrowRight } from 'lucide-react';

export default function Payment() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [processing, setProcessing] = useState(false);

  const handlePayment = () => {
    setProcessing(true);
    setTimeout(() => {
      navigate(`/receipt/${id}`);
    }, 3000);
  };

  if (processing) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6">
        <div className="relative flex items-center justify-center mb-12">
          <div className="absolute w-32 h-32 bg-orange-500/10 rounded-full animate-ping"></div>
          <div className="relative w-24 h-24 bg-orange-500/20 rounded-full flex items-center justify-center">
            <div className="w-16 h-16 bg-orange-500 rounded-full flex items-center justify-center shadow-lg">
              <div className="w-8 h-8 border-4 border-white border-t-transparent rounded-full animate-spin"></div>
            </div>
          </div>
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 mb-4">Processando pagamento...</h1>
        <p className="text-slate-500 text-center max-w-xs">
          Por favor, não feche o aplicativo. Estamos confirmando sua transação com segurança.
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col max-w-md mx-auto">
      <header className="flex items-center p-4 bg-white border-b border-slate-200">
        <h2 className="text-lg font-bold flex-1 text-center">Checkout</h2>
      </header>

      <div className="p-4 space-y-6 flex-1">
        <div className="flex flex-col items-center gap-2 py-4">
          <div className="flex items-center gap-1.5 bg-green-100 px-3 py-1 rounded-full">
            <Lock className="text-green-600 w-4 h-4" />
            <span className="text-green-700 text-xs font-bold uppercase tracking-wider">Ambiente 100% Seguro</span>
          </div>
        </div>

        <section className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <h3 className="text-slate-900 text-sm font-bold uppercase tracking-wider mb-3">Resumo do Serviço</h3>
          <div className="flex items-center gap-4">
            <div className="flex flex-col flex-1">
              <p className="text-slate-900 text-base font-semibold">Serviço de Guincho 24h</p>
              <p className="text-slate-500 text-sm">Click-Guincho Express</p>
            </div>
            <div className="text-right">
              <p className="text-slate-900 text-lg font-bold">R$ 180,00</p>
            </div>
          </div>
        </section>

        <section className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <h3 className="text-slate-900 text-sm font-bold uppercase tracking-wider mb-3">Forma de Pagamento</h3>
          <div className="flex items-center gap-4 p-3 border-2 border-orange-500 rounded-xl bg-orange-50">
            <CreditCard className="text-orange-500 w-6 h-6" />
            <div className="flex flex-col flex-1">
              <p className="text-slate-900 text-sm font-bold">PIX Copia e Cola</p>
              <p className="text-slate-500 text-xs">Aprovação imediata</p>
            </div>
            <div className="w-5 h-5 rounded-full border-4 border-orange-500 bg-white"></div>
          </div>
        </section>
      </div>

      <div className="p-4 bg-white border-t border-slate-200">
        <div className="flex justify-between items-center mb-4 px-2">
          <span className="text-slate-900 font-bold text-lg">Total</span>
          <span className="text-orange-500 font-extrabold text-2xl">R$ 180,00</span>
        </div>
        <button 
          onClick={handlePayment}
          className="w-full bg-orange-500 hover:bg-orange-600 text-white font-bold py-4 px-6 rounded-xl shadow-lg flex items-center justify-center gap-2"
        >
          CONFIRMAR E PAGAR
          <ArrowRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}
