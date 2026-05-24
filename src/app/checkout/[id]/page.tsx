'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function CheckoutPage({ params }: { params: { id: string } }) {
  const [reservation, setReservation] = useState<any>(null);
  const [timeLeft, setTimeLeft] = useState<number>(0);
  const [status, setStatus] = useState<string>('PENDING');
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const router = useRouter();

  // 1. Fetch the reservation's current status and expiry bounds
  useEffect(() => {
    fetch(`/api/reservations/${params.id}`)
      .then((res) => {
        if (!res.ok) throw new Error('Missing');
        return res.json();
      })
      .then((data) => {
        setReservation(data);
        setStatus(data.status);
        
        // Calculate remaining seconds against the database absolute expiry timestamp
        const remaining = Math.max(0, Math.floor((new Date(data.expiresAt).getTime() - Date.now()) / 1000));
        setTimeLeft(remaining);
      })
      .catch(() => {
        setErrorMsg('The requested reservation session could not be verified.');
      });
  }, [params.id]);

  // 2. Drive the active tick-interval countdown clock
  useEffect(() => {
    if (timeLeft <= 0 || status !== 'PENDING') return;
    
    const ticker = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) { 
          clearInterval(ticker);
          setStatus('EXPIRED'); 
          return 0; 
        }
        return prev - 1;
      });
    }, 1000);
    
    return () => clearInterval(ticker);
  }, [timeLeft, status]);

  // 3. Process payment confirmation or early cancellation releases
  const handleAction = async (endpoint: 'confirm' | 'release') => {
    setErrorMsg('');
    setIsProcessing(true);

    try {
      const resp = await fetch(`/api/reservations/${params.id}/${endpoint}`, { 
        method: 'POST',
        headers: { 'idempotency-key': crypto.randomUUID() }
      });

      if (resp.status === 410) {
        setStatus('EXPIRED');
        setErrorMsg('Expired: Your secure allocation hold timed out before payment went through.');
      } else if (!resp.ok) {
        throw new Error('Action failed');
      } else {
        setStatus(endpoint === 'confirm' ? 'CONFIRMED' : 'RELEASED');
      }
    } catch {
      setErrorMsg(`An unexpected error occurred while trying to ${endpoint} your order.`);
    } finally {
      setIsProcessing(false);
    }
  };

  const formatTimer = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (!reservation && !errorMsg) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <p className="text-sm font-medium text-gray-500 animate-pulse">Retrieving secure checkout slot...</p>
      </div>
    );
  }

  return (
    <main className="max-w-md mx-auto mt-16 p-8 bg-white border border-gray-200 rounded-2xl shadow-md font-sans">
      <h1 className="text-2xl font-black text-gray-900 mb-2">Secure Checkout</h1>
      <p className="text-xs text-gray-400 font-mono mb-6">Reservation ID: {params.id}</p>

      {errorMsg && (
        <div className="p-4 mb-4 text-xs font-semibold text-red-700 bg-red-50 rounded-lg border border-red-100 shadow-sm">
          {errorMsg}
        </div>
      )}

      {/* Real-time Order Status Banner */}
      <div className="p-4 bg-gray-50 border border-gray-200 rounded-xl mb-6 flex justify-between items-center">
        <span className="text-sm font-medium text-gray-600">Order Status:</span>
        <span className={`text-xs font-extrabold uppercase tracking-widest px-2.5 py-1 rounded-full ${
          status === 'CONFIRMED' ? 'bg-green-100 text-green-800' : 
          status === 'PENDING' ? 'bg-amber-100 text-amber-800' : 'bg-red-100 text-red-800'
        }`}>
          {status}
        </span>
      </div>

      {/* Live Countdown Clock Layer */}
      {status === 'PENDING' && (
        <div className="text-center py-6 border border-dashed rounded-xl border-amber-300 bg-amber-50/50 mb-6">
          <p className="text-xs uppercase tracking-wider text-amber-700 font-bold mb-1">Time Remaining to Complete Payment</p>
          <p className="text-4xl font-mono font-black text-amber-900 animate-pulse">
            {formatTimer(timeLeft)}
          </p>
        </div>
      )}

      {/* Interactive CTA Controls */}
      <div className="space-y-3">
        {status === 'PENDING' && (
          <>
            <button 
              onClick={() => handleAction('confirm')} 
              disabled={isProcessing}
              className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-sm transition disabled:bg-gray-300 disabled:cursor-not-allowed"
            >
              {isProcessing ? 'Processing Payment...' : 'Confirm Purchase'}
            </button>
            <button 
              onClick={() => handleAction('release')} 
              disabled={isProcessing}
              className="w-full py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-600 text-sm font-semibold rounded-xl transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Cancel Reservation Early
            </button>
          </>
        )}
        
        {status !== 'PENDING' && (
          <button 
            onClick={() => router.push('/products')} 
            className="w-full py-3.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl transition shadow-sm"
          >
            Return to Catalog Listing
          </button>
        )}
      </div>
    </main>
  );
}