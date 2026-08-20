'use client';

import { useState, useEffect } from 'react';

interface ServiceStatus {
  name: string;
  url: string;
  status: 'operational' | 'degraded' | 'down' | 'unknown';
  responseTime: number | null;
}

const services = [
  { name: 'AEGIS', url: 'https://aegis.cozanet.net' },
  { name: 'Cozanet OS', url: 'https://cozanet.net' }, // Assuming cozanet.net is the Cozanet OS status
  { name: 'Cozanet Chat', url: 'https://cozanet-chat.vercel.app' },
];

const getStatusColor = (status: ServiceStatus['status']) => {
  switch (status) {
    case 'operational':
      return 'bg-green-500';
    case 'degraded':
      return 'bg-yellow-500';
    case 'down':
      return 'bg-red-500';
    default:
      return 'bg-gray-500';
  }
};

const getStatusText = (status: ServiceStatus['status']) => {
  switch (status) {
    case 'operational':
      return 'Operational';
    case 'degraded':
      return 'Degraded Performance';
    case 'down':
      return 'Down';
    default:
      return 'Unknown';
  }
};

export default function Home() {
  const [serviceStatuses, setServiceStatuses] = useState<ServiceStatus[]>(
    services.map((s) => ({ ...s, status: 'unknown', responseTime: null }))
  );

  const checkServiceStatus = async (service: { name: string; url: string }) => {
    const startTime = Date.now();
    try {
      const response = await fetch(service.url, { mode: 'no-cors' });
      const endTime = Date.now();
      const responseTime = endTime - startTime;

      // For 'no-cors' mode, we can't directly read response.ok or status codes.
      // We assume if fetch doesn't throw an error, the service is at least reachable.
      // A more robust solution would involve a backend proxy to handle CORS.
      return {
        ...service,
        status: 'operational',
        responseTime,
      };
    } catch (error) {
      const endTime = Date.now();
      const responseTime = endTime - startTime;
      console.error(`Error checking ${service.name}:`, error);
      return {
        ...service,
        status: 'down',
        responseTime,
      };
    }
  };

  const refreshStatuses = async () => {
    const newStatuses = await Promise.all(
      services.map((service) => checkServiceStatus(service))
    );
    setServiceStatuses(newStatuses);
  };

  useEffect(() => {
    refreshStatuses();
    const interval = setInterval(refreshStatuses, 30000); // Refresh every 30 seconds
    return () => clearInterval(interval);
  }, []);

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-6 bg-gray-900 text-gray-100">
      <h1 className="text-5xl font-bold mb-10">Cozanet Status</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full max-w-4xl">
        {serviceStatuses.map((service) => (
          <div
            key={service.name}
            className="bg-gray-800 p-6 rounded-lg shadow-lg flex flex-col items-center"
          >
            <h2 className="text-2xl font-semibold mb-4">{service.name}</h2>
            <div classNamen="flex items-center space-x-3 mb-4">
              <span
                className={`w-4 h-4 rounded-full ${getStatusColor(service.status)}`}
              ></span>
              <span className="text-lg">{getStatusText(service.status)}</span>
            </div>
            {service.responseTime !== null && (
              <p className="text-gray-400">
                Response Time: {service.responseTime}ms
              </p>
            )}
          </div>
        ))}
      </div>

      <button
        onClick={refreshStatuses}
        className="mt-10 px-6 py-3 bg-blue-600 hover:bg-blue-700 rounded-lg text-lg font-medium transition-colors"
      >
        Refresh Now
      </button>
    </main>
  );
}
