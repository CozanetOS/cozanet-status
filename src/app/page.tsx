'use client';

import { useState, useEffect } from 'react';

interface ServiceStatus {
  name: string;
  url: string;
  status: 'operational' | 'degraded' | 'down' | 'unknown';
  responseTime: number | null;
  httpStatus: number | null;
}

const getStatusColor = (status: ServiceStatus['status']) => {
  switch (status) {
    case 'operational': return 'bg-emerald-500';
    case 'degraded': return 'bg-amber-500';
    case 'down': return 'bg-red-500';
    default: return 'bg-slate-500';
  }
};

const getStatusText = (status: ServiceStatus['status']) => {
  switch (status) {
    case 'operational': return 'Operational';
    case 'degraded': return 'Degraded Performance';
    case 'down': return 'Down';
    default: return 'Checking...';
  }
};

export default function Home() {
  const [serviceStatuses, setServiceStatuses] = useState<ServiceStatus[]>(
    [
      { name: 'AEGIS', url: 'https://aegis.cozanet.net', status: 'unknown', responseTime: null, httpStatus: null },
      { name: 'Cozanet OS', url: 'https://cozanet.net', status: 'unknown', responseTime: null, httpStatus: null },
      { name: 'Cozanet Chat', url: 'https://cozanet-chat.vercel.app', status: 'unknown', responseTime: null, httpStatus: null },
    ]
  );
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [loading, setLoading] = useState(false);

  const refreshStatuses = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/health');
      const data = await response.json();
      if (data.services) {
        setServiceStatuses(data.services);
        setLastUpdated(new Date());
      }
    } catch (error) {
      console.error('Failed to fetch status:', error);
    }
    setLoading(false);
  };

  useEffect(() => {
    refreshStatuses();
    const interval = setInterval(refreshStatuses, 30000);
    return () => clearInterval(interval);
  }, []);

  const allOperational = serviceStatuses.every((s) => s.status === 'operational');

  return (
    <main className="flex min-h-screen flex-col items-center justify-start p-6 pt-20 bg-slate-950 text-slate-100">
      <div className="mb-2 text-sm text-slate-400">
        {lastUpdated ? `Last updated: ${lastUpdated.toLocaleTimeString()}` : 'Loading...'}
      </div>
      <h1 className="text-5xl font-bold mb-2">Cozanet Status</h1>
      <div className={`mb-10 px-4 py-2 rounded-full text-sm font-medium ${allOperational ? 'bg-emerald-500/20 text-emerald-400' : 'bg-amber-500/20 text-amber-400'}`}>
        {allOperational ? 'All Systems Operational' : 'Some Systems Experiencing Issues'}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-4xl">
        {serviceStatuses.map((service) => (
          <div
            key={service.name}
            className="bg-slate-900 p-6 rounded-xl border border-slate-800 shadow-lg flex flex-col items-center"
          >
            <h2 className="text-2xl font-semibold mb-4">{service.name}</h2>
            <div className="flex items-center space-x-3 mb-4">
              <span className={`w-4 h-4 rounded-full ${getStatusColor(service.status)} ${service.status === 'unknown' ? 'animate-pulse' : ''}`} />
              <span className="text-lg">{getStatusText(service.status)}</span>
            </div>
            {service.responseTime !== null && (
              <p className="text-slate-400 text-sm">
                Response Time: {service.responseTime}ms
              </p>
            )}
            {service.httpStatus !== null && (
              <p className="text-slate-500 text-xs mt-1">
                HTTP {service.httpStatus}
              </p>
            )}
          </div>
        ))}
      </div>

      <button
        onClick={refreshStatuses}
        disabled={loading}
        className="mt-10 px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 rounded-lg text-lg font-medium transition-colors"
      >
        {loading ? 'Checking...' : 'Refresh Now'}
      </button>
    </main>
  );
}
