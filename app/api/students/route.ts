import { NextResponse } from 'next/server';
import { getStudents } from '@/lib/sheets';
import { mockStudents } from '@/lib/mock-data';

export async function GET() {
  // Check if Google Sheets is configured
  const isConfigured = process.env.GOOGLE_SHEET_ID && process.env.GOOGLE_SERVICE_ACCOUNT_KEY;

  if (!isConfigured) {
    console.log('Google Sheets not configured, using mock data');
    return NextResponse.json(mockStudents);
  }

  try {
    const students = await getStudents();
    return NextResponse.json(students);
  } catch (error) {
    console.error('Error fetching students:', error);
    return NextResponse.json(
      { error: 'Failed to fetch students' },
      { status: 500 }
    );
  }
}
