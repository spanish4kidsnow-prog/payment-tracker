import { NextRequest, NextResponse } from 'next/server';
import { addPayment } from '@/lib/sheets';
import { PaymentUpdate } from '@/types';

export async function POST(request: NextRequest) {
  // Check if Google Sheets is configured
  const isConfigured = process.env.GOOGLE_SHEET_ID && process.env.GOOGLE_SERVICE_ACCOUNT_KEY;

  if (!isConfigured) {
    console.log('Google Sheets not configured - demo mode, payment not saved');
    // In demo mode, just return success without actually saving
    return NextResponse.json({
      success: true,
      demo: true,
      message: 'Demo mode: Payment recorded but not saved to Google Sheets'
    });
  }

  try {
    const body: PaymentUpdate = await request.json();

    // Log the payment details
    console.log('Recording payment:', {
      studentName: body.studentName,
      month: body.month,
      week: body.week,
      paymentType: body.paymentType,
      amount: body.amount,
      method: body.method,
    });

    await addPayment({
      studentName: body.studentName,
      month: body.month,
      week: body.week,
      paymentType: body.paymentType,
      amount: body.amount,
      method: body.method,
      date: body.date,
      sessionId: body.sessionId,
      status: body.status,
      notes: body.notes,
      selectedWeeks: body.selectedWeeks, // Pass selected weeks array
    });

    console.log('Payment saved successfully to Google Sheets');
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error adding payment:', error);
    return NextResponse.json(
      { error: 'Failed to add payment' },
      { status: 500 }
    );
  }
}
