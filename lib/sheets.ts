import { google } from 'googleapis';
import { Student, MonthlyPayments, PaymentRecord } from '@/types';

const SHEET_ID = process.env.GOOGLE_SHEET_ID!;
const STUDENTS_SHEET = 'Students';
const PAYMENTS_SHEET = 'Payments';

// For local testing, we'll use a service account or OAuth
// This function gets the Google Sheets client
async function getGoogleSheetsClient() {
  const auth = new google.auth.GoogleAuth({
    credentials: JSON.parse(process.env.GOOGLE_SERVICE_ACCOUNT_KEY || '{}'),
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
  });

  const client = await auth.getClient();
  return google.sheets({ version: 'v4', auth: client as any });
}

// Month names
const MONTHS = ['AUG', 'SEP', 'OCT', 'NOV', 'DEC', 'JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL'];

// Student group order for payment tracking (groups shown as single row)
const STUDENT_GROUP_ORDER = [
  'Harper & Brooklyn',
  'Miah & Twins',
  'Elle',
  'Belinda',
  'Jace',
  'Elizabeth',
  'Gage & Kayla',
  'Willa',
];

// Parse student data from the Students sheet
function parseStudentsData(rows: any[][]): Student[] {
  if (!rows || rows.length < 2) return [];

  const students: Student[] = [];

  // Header row is row 0
  // Data starts at row 1
  for (let i = 1; i < rows.length; i++) {
    const row = rows[i];

    // Skip empty rows
    if (!row[0]) continue;

    students.push({
      name: row[0]?.toString() || '',
      age: parseFloat(row[1]) || 0,
      household: row[2]?.toString() || '',
      monday: row[3]?.toString() || undefined,
      tuesday: row[4]?.toString() || undefined,
      wednesday: row[5]?.toString() || undefined,
      thursday: row[6]?.toString() || undefined,
      friday: row[7]?.toString() || undefined,
      online: row[8]?.toString() || '',
      inPerson: row[9]?.toString() || '',
      contactInfo: row[10]?.toString() || '',
      spanishLevel: row[11]?.toString() || '',
      perHour: parseFloat(row[12]) || 0,
      startingDate: row[13]?.toString() || '',
      paymentSchedule: (row[14]?.toString() as 'Weekly' | 'Bi-Weekly' | 'Monthly') || 'Weekly',
      paymentMethod: row[15]?.toString() || '',
      notes: row[16]?.toString() || '',
      payments: {},
      rowIndex: i + 1, // Sheet rows are 1-indexed
    });
  }

  return students;
}

// Parse payment records from the Payments sheet
function parsePaymentsData(rows: any[][]): PaymentRecord[] {
  if (!rows || rows.length < 2) return [];

  const payments: PaymentRecord[] = [];

  console.log('=== PARSING PAYMENTS FROM SHEET ===');
  console.log('Total rows:', rows.length);

  // Header row is row 0
  // Data starts at row 1
  for (let i = 1; i < rows.length; i++) {
    const row = rows[i];

    // Skip empty rows and month total rows
    if (!row[0] || row[8] === 'MONTH TOTAL') {
      console.log(`Skipping row ${i}: empty or month total`);
      continue;
    }

    // Parse week marks from column D (e.g., "1,3" or "1,2,3,4,5")
    const weekMarks = row[3]?.toString() || '';
    const weeks = weekMarks.split(',').map((w: string) => parseInt(w.trim())).filter((w: number) => !isNaN(w));
    const week = weeks.length > 0 ? weeks[0] : null; // Use first week for compatibility

    const payment = {
      studentName: row[0]?.toString() || '',
      date: row[1]?.toString() || '',
      month: row[2]?.toString() || '',
      week: week,
      paymentType: (row[4]?.toString() as 'Weekly' | 'Bi-Weekly' | 'Monthly') || 'Weekly',
      amount: parseFloat(row[5]) || 0,
      method: row[6]?.toString() || '',
      sessionId: row[7]?.toString() || '',
      status: (row[8]?.toString() as 'Paid' | 'Absent' | 'MONTH TOTAL') || 'Paid',
      notes: row[9]?.toString() || '',
    };

    console.log(`Row ${i}: ${payment.studentName} - ${payment.month} - Week ${payment.week} - $${payment.amount}`);
    payments.push(payment);
  }

  console.log('Total payments parsed:', payments.length);
  return payments;
}

// Aggregate payments by student and month
function aggregatePayments(paymentRecords: PaymentRecord[]): { [studentName: string]: MonthlyPayments } {
  const aggregated: { [studentName: string]: MonthlyPayments } = {};

  // Map group names to individual student names (case-insensitive)
  const groupToStudents: { [groupName: string]: string[] } = {
    'HARPER & BROOKLYN': ['HARPER', 'BROOKLYN'],
    'MIAH & TWINS': ['MIAH', 'LEA', 'NOAH', 'NOAH/LEA'],
    'GAGE & KAYLA': ['GAGE', 'KAYLA'],
    'ELLE': ['ELLE'],
    'BELINDA': ['BELINDA'],
    'JACE': ['JACE'],
    'ELIZABETH': ['ELIZABETH'],
    'WILLA': ['WILLA'],
  };

  console.log('=== AGGREGATING PAYMENTS ===');

  for (const payment of paymentRecords) {
    // Get the list of students for this group/payment (case-insensitive lookup)
    const paymentNameUpper = payment.studentName.toUpperCase();
    const studentsInGroup = groupToStudents[paymentNameUpper] || [payment.studentName];

    console.log(`Processing payment: ${payment.studentName} (${paymentNameUpper}) -> Students: [${studentsInGroup.join(', ')}]`);

    // Assign payment to all students in the group
    for (const studentName of studentsInGroup) {
      if (!aggregated[studentName]) {
        aggregated[studentName] = {};
      }

      if (!aggregated[studentName][payment.month]) {
        aggregated[studentName][payment.month] = {
          week1: 0,
          week2: 0,
          week3: 0,
          week4: 0,
          week5: 0,
          monthTotal: 0,
        };
      }

      const monthData = aggregated[studentName][payment.month];

      // Add payment amount to the appropriate week (accumulate, don't overwrite)
      if (payment.week) {
        const weekKey = `week${payment.week}` as 'week1' | 'week2' | 'week3' | 'week4' | 'week5';
        const oldAmount = monthData[weekKey] || 0;
        monthData[weekKey] = oldAmount + payment.amount;
        console.log(`  Added $${payment.amount} to ${studentName} ${payment.month} ${weekKey}: ${oldAmount} -> ${monthData[weekKey]}`);
      }

      // Add to month total (accumulate all payments for this month)
      const oldTotal = monthData.monthTotal || 0;
      monthData.monthTotal = oldTotal + payment.amount;
      console.log(`  Added $${payment.amount} to ${studentName} ${payment.month} monthTotal: ${oldTotal} -> ${monthData.monthTotal}`);
    }
  }

  console.log('=== AGGREGATION COMPLETE ===');
  console.log('Aggregated student names:', Object.keys(aggregated));

  return aggregated;
}

// Read all students from both sheets
export async function getStudents(): Promise<Student[]> {
  try {
    const sheets = await getGoogleSheetsClient();

    // Read Students sheet
    const studentsResponse = await sheets.spreadsheets.values.get({
      spreadsheetId: SHEET_ID,
      range: `${STUDENTS_SHEET}!A:Q`, // Columns A through Q
    });

    // Read Payments sheet
    const paymentsResponse = await sheets.spreadsheets.values.get({
      spreadsheetId: SHEET_ID,
      range: `${PAYMENTS_SHEET}!A:J`, // Columns A through J
    });

    const students = parseStudentsData(studentsResponse.data.values || []);
    const paymentRecords = parsePaymentsData(paymentsResponse.data.values || []);
    const aggregatedPayments = aggregatePayments(paymentRecords);

    console.log('=== PAYMENT DEBUGGING ===');
    console.log('Payment records found:', paymentRecords.length);
    console.log('Payment records:', paymentRecords.map(p => ({ student: p.studentName, month: p.month, amount: p.amount })));
    console.log('Aggregated payments keys:', Object.keys(aggregatedPayments));
    console.log('Student names:', students.map(s => s.name));

    // Merge payment data into students
    for (const student of students) {
      const studentNameUpper = student.name.toUpperCase();

      // Try exact match first
      if (aggregatedPayments[student.name]) {
        student.payments = aggregatedPayments[student.name];
        console.log(`✓ Matched payment for ${student.name}`);
      }
      // Try uppercase match
      else if (aggregatedPayments[studentNameUpper]) {
        student.payments = aggregatedPayments[studentNameUpper];
        console.log(`✓ Matched payment for ${student.name} via uppercase ${studentNameUpper}`);
      }
      else {
        console.log(`✗ No payment found for ${student.name} (tried: ${student.name}, ${studentNameUpper})`);
      }
    }

    return students;
  } catch (error) {
    console.error('Error reading from sheets:', error);
    throw error;
  }
}

// Add a new payment record to the Payments sheet
export async function addPayment(payment: {
  studentName: string;
  month: string;
  week?: number;
  paymentType: 'Weekly' | 'Bi-Weekly' | 'Monthly';
  amount: number;
  method: string;
  date?: string;
  sessionId?: string;
  status?: 'Paid' | 'Absent';
  notes?: string;
  selectedWeeks?: number[]; // Array of selected weeks
}): Promise<void> {
  try {
    const sheets = await getGoogleSheetsClient();

    // Get sheet metadata to find the correct sheetId
    const spreadsheet = await sheets.spreadsheets.get({
      spreadsheetId: SHEET_ID,
    });

    const paymentsSheet = spreadsheet.data.sheets?.find(
      sheet => sheet.properties?.title === PAYMENTS_SHEET
    );

    if (!paymentsSheet || paymentsSheet.properties?.sheetId === undefined) {
      throw new Error(`Could not find ${PAYMENTS_SHEET} sheet`);
    }

    const paymentsSheetId = paymentsSheet.properties.sheetId;

    // Format the date if not provided
    const paymentDate = payment.date || new Date().toLocaleDateString('en-US');

    // Format week marks based on selected weeks
    let weekMarks = '';
    if (payment.paymentType === 'Monthly') {
      weekMarks = '1,2,3,4,5';
    } else if (payment.selectedWeeks && payment.selectedWeeks.length > 0) {
      // Use the selected weeks array
      weekMarks = payment.selectedWeeks.sort((a, b) => a - b).join(',');
    } else if (payment.week) {
      // Fallback to single week
      weekMarks = `${payment.week}`;
    }

    console.log('Adding payment to Google Sheets:', {
      student: payment.studentName,
      month: payment.month,
      weekMarks,
      type: payment.paymentType,
    });

    // Read existing payments
    const paymentsResponse = await sheets.spreadsheets.values.get({
      spreadsheetId: SHEET_ID,
      range: `${PAYMENTS_SHEET}!A:J`,
    });

    const existingRows = paymentsResponse.data.values || [];

    // Determine the group name
    let groupName = payment.studentName;

    // Check if this is already a group name
    const isGroupName = STUDENT_GROUP_ORDER.some(g => g.toLowerCase() === payment.studentName.toLowerCase());

    if (!isGroupName) {
      // Find which group this individual student belongs to
      const studentNameUpper = payment.studentName.toUpperCase();

      // Map individual student names to group names
      if (['HARPER', 'BROOKLYN'].includes(studentNameUpper)) {
        groupName = 'Harper & Brooklyn';
      } else if (['MIAH', 'LEA', 'NOAH', 'NOAH/LEA'].includes(studentNameUpper)) {
        groupName = 'Miah & Twins';
      } else if (studentNameUpper === 'ELLE') {
        groupName = 'Elle';
      } else if (studentNameUpper === 'BELINDA') {
        groupName = 'Belinda';
      } else if (studentNameUpper === 'JACE') {
        groupName = 'Jace';
      } else if (studentNameUpper === 'ELIZABETH') {
        groupName = 'Elizabeth';
      } else if (['GAGE', 'KAYLA'].includes(studentNameUpper)) {
        groupName = 'Gage & Kayla';
      } else if (studentNameUpper === 'WILLA') {
        groupName = 'Willa';
      }
    }

    // Always create a new row for each payment (don't update existing rows)
    // This allows multiple payments per group per month

    // Prepare the row data (using group name)
    const rowData = [
      groupName,  // Use group name instead of individual student name
      paymentDate,
      payment.month,
      weekMarks,
      payment.paymentType,
      payment.amount,
      payment.method,
      payment.sessionId || '',
      payment.status || 'Paid',
      payment.notes || '',
    ];

    // Always insert a new row - find the correct position for this month
    console.log(`Creating new row for ${groupName} in ${payment.month}`);

    const monthIndex = MONTHS.indexOf(payment.month);
    let insertRowIndex = existingRows.length + 1; // Default: append at end

    // Find where to insert by looking at month column
    for (let i = 1; i < existingRows.length; i++) {
      const rowMonth = existingRows[i][2]?.toString() || '';
      const rowMonthIndex = MONTHS.indexOf(rowMonth);

      // If we find a month that comes after our target month, insert before it
      if (rowMonthIndex > monthIndex) {
        insertRowIndex = i + 1;
        break;
      }

      // If we're in the same month, insert at the end of this month's section
      if (rowMonth === payment.month) {
        let j = i + 1;
        while (j < existingRows.length && existingRows[j][2]?.toString() === payment.month) {
          j++;
        }
        insertRowIndex = j + 1;
        break;
      }
    }

    // Insert new row
    await sheets.spreadsheets.batchUpdate({
      spreadsheetId: SHEET_ID,
      requestBody: {
        requests: [
          {
            insertDimension: {
              range: {
                sheetId: paymentsSheetId,
                dimension: 'ROWS',
                startIndex: insertRowIndex - 1,
                endIndex: insertRowIndex,
              },
            },
          },
        ],
      },
    });

    // Write data to the new row
    await sheets.spreadsheets.values.update({
      spreadsheetId: SHEET_ID,
      range: `${PAYMENTS_SHEET}!A${insertRowIndex}:J${insertRowIndex}`,
      valueInputOption: 'RAW',
      requestBody: {
        values: [rowData],
      },
    });

    console.log(`Payment inserted successfully at row ${insertRowIndex}`);
  } catch (error) {
    console.error('Error adding payment:', error);
    if (error instanceof Error) {
      console.error('Error message:', error.message);
      console.error('Error stack:', error.stack);
    }
    throw error;
  }
}

// Delete a payment from the Payments sheet
export async function deletePayment(
  groupName: string,
  month: string
): Promise<void> {
  try {
    const sheets = await getGoogleSheetsClient();

    // Get sheet metadata to find the correct sheetId
    const spreadsheet = await sheets.spreadsheets.get({
      spreadsheetId: SHEET_ID,
    });

    const paymentsSheet = spreadsheet.data.sheets?.find(
      sheet => sheet.properties?.title === PAYMENTS_SHEET
    );

    if (!paymentsSheet || paymentsSheet.properties?.sheetId === undefined) {
      throw new Error(`Could not find ${PAYMENTS_SHEET} sheet`);
    }

    const paymentsSheetId = paymentsSheet.properties.sheetId;

    // Find the payment row
    const paymentsResponse = await sheets.spreadsheets.values.get({
      spreadsheetId: SHEET_ID,
      range: `${PAYMENTS_SHEET}!A:J`,
    });

    const existingRows = paymentsResponse.data.values || [];
    let targetRow = -1;

    for (let i = 1; i < existingRows.length; i++) {
      const rowName = existingRows[i][0]?.toString() || '';
      const rowMonth = existingRows[i][2]?.toString() || '';

      if (rowName.toLowerCase() === groupName.toLowerCase() && rowMonth === month) {
        targetRow = i + 1; // +1 for 1-indexed sheets
        break;
      }
    }

    if (targetRow === -1) {
      throw new Error(`Could not find payment for ${groupName} in ${month}`);
    }

    // Delete the row
    await sheets.spreadsheets.batchUpdate({
      spreadsheetId: SHEET_ID,
      requestBody: {
        requests: [
          {
            deleteDimension: {
              range: {
                sheetId: paymentsSheetId,
                dimension: 'ROWS',
                startIndex: targetRow - 1,
                endIndex: targetRow,
              },
            },
          },
        ],
      },
    });

    console.log(`Payment deleted successfully for ${groupName} in ${month}`);
  } catch (error) {
    console.error('Error deleting payment:', error);
    throw error;
  }
}

// Update a student field in the Students sheet
export async function updateStudent(
  rowIndex: number,
  field: string,
  value: string
): Promise<void> {
  try {
    const sheets = await getGoogleSheetsClient();

    // Map field names to column letters in Students sheet
    const fieldToColumn: { [key: string]: string } = {
      'name': 'A',             // Column A
      'age': 'B',              // Column B
      'household': 'C',        // Column C
      'perHour': 'M',          // Column M
      'paymentSchedule': 'O',  // Column O
      'paymentMethod': 'P',    // Column P
      'notes': 'Q',            // Column Q
    };

    const column = fieldToColumn[field];
    if (!column) {
      throw new Error(`Unknown field: ${field}`);
    }

    const cell = `${STUDENTS_SHEET}!${column}${rowIndex}`;

    await sheets.spreadsheets.values.update({
      spreadsheetId: SHEET_ID,
      range: cell,
      valueInputOption: 'RAW',
      requestBody: {
        values: [[value]],
      },
    });
  } catch (error) {
    console.error('Error updating student:', error);
    throw error;
  }
}
