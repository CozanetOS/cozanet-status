import { NextResponse } from 'next/server';

interface ServiceCheck {
  name: string;
  url: string;
  status: 'operational' | 'degraded' | 'down';
  responseTime: number;
  httpStatus: number | null;
}

const SERVICES = [
  { name: 'AEGIS', url: 'https://aegis.cozanet.net' },
  { name: 'Cozanet OS', url: 'https://cozanet.net' },
  { name: 'Cozanet Chat', url: 'https://cozanet-chat.vercel.app' },
];

export async function GET() {
  const checks = await Promise.all(
    SERVICES.map(async (service) => {
      const startTime = Date.now();
      try {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 10000);
        const response = await fetch(service.url, {
          signal: controller.signal,
          headers: { 'User-Agent': 'Cozanet-Status-Check/1.0' },
        });
        clearTimeout(timeout);
        const responseTime = Date.now() - startTime;
        const httpStatus = response.status;
        const status: ServiceCheck['status'] =
          responseTime > 3000 ? 'degraded' : 'operational';
        return { ...service, status, responseTime, httpStatus };
      } catch (error) {
        const responseTime = Date.now() - startTime;
        return { ...service, status: 'down' as const, responseTime, httpStatus: null };
      }
    })
  );

  const overallOperational = checks.every((c) => c.status === 'operational');
  return NextResponse.json(
    {
      timestamp: new Date().toISOString(),
      overall: overallOperational ? 'operational' : 'issues',
      services: checks,
    },
    { status: 200 }
  );
}
