import { NextRequest, NextResponse } from 'next/server';
import { updateStudent } from '@/lib/sheets';

export async function POST(request: NextRequest) {
  // Check if Google Sheets is configured
  const isConfigured = process.env.GOOGLE_SHEET_ID && process.env.GOOGLE_SERVICE_ACCOUNT_KEY;

  if (!isConfigured) {
    console.log('Google Sheets not configured - demo mode, student not updated');
    return NextResponse.json({
      success: true,
      demo: true,
      message: 'Demo mode: Student updated in memory but not saved to Google Sheets'
    });
  }

  try {
    const body = await request.json();
    const { studentName, rowIndex, field, value } = body;

    if (!studentName || !rowIndex || !field || value === undefined) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    await updateStudent(rowIndex, field, value);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error updating student:', error);
    return NextResponse.json(
      { error: 'Failed to update student' },
      { status: 500 }
    );
  }
}
