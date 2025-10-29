import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  // Check if Google Sheets is configured
  const isConfigured = process.env.GOOGLE_SHEET_ID && process.env.GOOGLE_SERVICE_ACCOUNT_KEY;

  if (!isConfigured) {
    console.log('Google Sheets not configured - demo mode');
    return NextResponse.json({
      success: true,
      demo: true,
      message: 'Demo mode: Student not deleted from Google Sheets'
    });
  }

  try {
    const body = await request.json();
    const { rowIndex } = body;

    if (!rowIndex) {
      return NextResponse.json(
        { error: 'Row index is required' },
        { status: 400 }
      );
    }

    const { google } = require('googleapis');

    const auth = new google.auth.GoogleAuth({
      credentials: JSON.parse(process.env.GOOGLE_SERVICE_ACCOUNT_KEY || '{}'),
      scopes: ['https://www.googleapis.com/auth/spreadsheets'],
    });

    const client = await auth.getClient();
    const sheets = google.sheets({ version: 'v4', auth: client as any });

    // Get sheet metadata to find the correct sheetId for Students sheet
    const spreadsheet = await sheets.spreadsheets.get({
      spreadsheetId: process.env.GOOGLE_SHEET_ID,
    });

    const studentsSheet = spreadsheet.data.sheets?.find(
      (sheet: any) => sheet.properties?.title === 'Students'
    );

    if (!studentsSheet || studentsSheet.properties?.sheetId === undefined) {
      throw new Error('Could not find Students sheet');
    }

    const studentsSheetId = studentsSheet.properties.sheetId;

    // Delete the row
    await sheets.spreadsheets.batchUpdate({
      spreadsheetId: process.env.GOOGLE_SHEET_ID,
      requestBody: {
        requests: [
          {
            deleteDimension: {
              range: {
                sheetId: studentsSheetId,
                dimension: 'ROWS',
                startIndex: rowIndex - 1, // Convert to 0-indexed
                endIndex: rowIndex,
              },
            },
          },
        ],
      },
    });

    console.log(`Student at row ${rowIndex} deleted successfully`);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting student:', error);
    return NextResponse.json(
      { error: 'Failed to delete student' },
      { status: 500 }
    );
  }
}
