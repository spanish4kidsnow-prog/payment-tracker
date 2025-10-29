import { NextRequest, NextResponse } from 'next/server';
import { deletePayment } from '@/lib/sheets';

export async function POST(request: NextRequest) {
  // Check if Google Sheets is configured
  const isConfigured = process.env.GOOGLE_SHEET_ID && process.env.GOOGLE_SERVICE_ACCOUNT_KEY;

  if (!isConfigured) {
    console.log('Google Sheets not configured - demo mode');
    return NextResponse.json({
      success: true,
      demo: true,
      message: 'Demo mode: Payment not deleted from Google Sheets'
    });
  }

  try {
    const body = await request.json();
    const { groupName, month } = body;

    if (!groupName || !month) {
      return NextResponse.json(
        { error: 'Group name and month are required' },
        { status: 400 }
      );
    }

    await deletePayment(groupName, month);

    console.log('Payment deleted successfully');
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting payment:', error);
    return NextResponse.json(
      { error: 'Failed to delete payment' },
      { status: 500 }
    );
  }
}
