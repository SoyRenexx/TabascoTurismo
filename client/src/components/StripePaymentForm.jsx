import React, { useState } from 'react';
import { CardElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { ShieldCheck, Loader, CreditCard, AlertTriangle } from 'lucide-react';

const StripePaymentForm = ({ totalMonto, clientSecret, onPaymentSuccess }) => {
  const stripe = useStripe();
  const elements = useElements();
  const [paying, setPaying] = useState(false);
  const [error, setError] = useState(null);
  const [cardName, setCardName] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!stripe || !elements) {
      return; // Stripe.js has not loaded yet.
    }

    if (!cardName) {
      setError("Por favor ingresa el nombre que aparece en la tarjeta.");
      return;
    }

    setPaying(true);
    setError(null);

    const cardElement = elements.getElement(CardElement);

    try {
      const { paymentIntent, error: stripeError } = await stripe.confirmCardPayment(clientSecret, {
        payment_method: {
          card: cardElement,
          billing_details: {
            name: cardName,
          },
        },
      });

      if (stripeError) {
        setError(stripeError.message);
      } else if (paymentIntent.status === 'succeeded') {
        onPaymentSuccess(paymentIntent.id);
      } else {
        setError('El pago no pudo ser procesado.');
      }
    } catch (err) {
      setError('Ocurrió un error inesperado al procesar el pago.');
    } finally {
      setPaying(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-5 flex-grow">
      {/* Indicador de Pago Seguro */}
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-3.5 flex items-center gap-2.5 text-xs text-blue-800">
        <ShieldCheck className="h-5 w-5 text-blue-600 shrink-0" />
        <span>Pago procesado de forma segura mediante <strong>Stripe</strong>.</span>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-3.5 flex items-center gap-2.5 text-xs text-red-800">
          <AlertTriangle className="h-5 w-5 text-red-600 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="space-y-4">
        {/* Tarjetahabiente */}
        <div>
          <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Nombre en la tarjeta</label>
          <input
            type="text"
            required
            value={cardName}
            onChange={(e) => setCardName(e.target.value)}
            placeholder="Juan Pérez Miranda"
            className="w-full py-2.5 px-3 border border-slate-200 rounded-xl bg-white text-sm focus:outline-none focus:ring-2 focus:ring-eden-500"
          />
        </div>

        {/* Card Element de Stripe */}
        <div>
          <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">Detalles de la tarjeta</label>
          <div className="w-full py-3 px-4 border border-slate-200 rounded-xl bg-white focus-within:ring-2 focus-within:ring-eden-500">
            <CardElement 
              options={{
                style: {
                  base: {
                    fontSize: '14px',
                    color: '#1e293b', // slate-800
                    '::placeholder': {
                      color: '#94a3b8', // slate-400
                    },
                    iconColor: '#475569', // slate-600
                  },
                  invalid: {
                    color: '#ef4444', // red-500
                    iconColor: '#ef4444',
                  },
                },
                hidePostalCode: true,
              }}
            />
          </div>
        </div>
      </div>

      {/* Resumen Total Pago */}
      <div className="border-t border-slate-100 pt-4 flex justify-between items-center text-sm">
        <span className="font-light text-slate-500">Monto total a debitar:</span>
        <span className="text-lg font-extrabold text-slate-900 font-sans">${parseFloat(totalMonto).toFixed(2)} MXN</span>
      </div>

      <button
        type="submit"
        disabled={paying || !stripe}
        className="w-full bg-eden-600 hover:bg-eden-700 text-white font-semibold py-3 rounded-xl shadow-md transition-premium mt-4 flex items-center justify-center gap-2"
      >
        {paying ? <Loader className="animate-spin h-5 w-5" /> : `Pagar $${parseFloat(totalMonto).toFixed(2)}`}
      </button>
    </form>
  );
};

export default StripePaymentForm;
