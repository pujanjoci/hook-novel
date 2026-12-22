import { NextResponse } from 'next/server';
import {
  fetchGAS,
  getPublicReaderUrl,
  isSheetsConfigured,
} from '@/lib/sheets/gasClient';
import type { SheetsDashboardStats, SheetsStatusResponse } from '@/lib/sheets/types';

export async function GET() {
  const readerUrl = getPublicReaderUrl();
  const configured = isSheetsConfigured();

  if (!configured) {
    const payload: SheetsStatusResponse = {
      configured: false,
      connected: false,
      readerUrl,
      stats: null,
      error: 'GAS_ENDPOINT or GAS_KEY is missing in .env.local',
    };
    return NextResponse.json(payload);
  }

  const res = await fetchGAS<SheetsDashboardStats>('getDashboardStats');
  if (!res.success) {
    const payload: SheetsStatusResponse = {
      configured: true,
      connected: false,
      readerUrl,
      stats: null,
      error: res.error || 'Failed to connect to Google Sheets API',
    };
    return NextResponse.json(payload);
  }

  const payload: SheetsStatusResponse = {
    configured: true,
    connected: true,
    readerUrl,
    stats: res.data,
  };
  return NextResponse.json(payload);
}
