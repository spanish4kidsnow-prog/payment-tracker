import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  // Check if Google Sheets is configured
  const isConfigured = process.env.GOOGLE_SHEET_ID && process.env.GOOGLE_SERVICE_ACCOUNT_KEY;

  if (!isConfigured) {
    console.log('Google Sheets not configured - demo mode');
    return NextResponse.json({
      success: true,
      demo: true,
      message: 'Demo mode: Student not saved to Google Sheets'
    });
  }

  try {
    const body = await request.json();
    const { name, age, perHour, paymentSchedule, household } = body;

    // Add student to Google Sheets
    const { google } = require('googleapis');

    const auth = new google.auth.GoogleAuth({
      credentials: JSON.parse(process.env.GOOGLE_SERVICE_ACCOUNT_KEY || '{}'),
      scopes: ['https://www.googleapis.com/auth/spreadsheets'],
    });

    const client = await auth.getClient();
    const sheets = google.sheets({ version: 'v4', auth: client as any });

    // Prepare student row data
    const rowData = [
      name,
      age || '',
      household || '',
      '', // monday
      '', // tuesday
      '', // wednesday
      '', // thursday
      '', // friday
      '', // online
      '', // in person
      '', // contact info
      '', // spanish level
      perHour || '',
      '', // starting date
      paymentSchedule || 'Weekly',
      '', // payment method
      '', // notes
    ];

    // Append to Students sheet
    await sheets.spreadsheets.values.append({
      spreadsheetId: process.env.GOOGLE_SHEET_ID,
      range: 'Students!A1',
      valueInputOption: 'RAW',
      insertDataOption: 'INSERT_ROWS',
      requestBody: {
        values: [rowData],
      },
    });

    console.log('Student added successfully');
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error adding student:', error);
    return NextResponse.json(
      { error: 'Failed to add student' },
      { status: 500 }
    );
  }
}
