const fs = require('fs');
const path = require('path');

// Read the CSV file
const csvPath = path.join(__dirname, 'SPANISH STUDENTS INFO 2025_26 - Sheet1.csv');
const csvContent = fs.readFileSync(csvPath, 'utf-8');
const lines = csvContent.split('\n');

// Parse CSV data
const students = [];
const payments = [];

// Month columns mapping (based on row 3)
const monthColumns = {
  'AUG': 12,
  'SEP': 13,
  'OCT': 18, // OCT starts at column 18
  'NOV': 24,
  'DEC': 30,
  'JAN': 36,
  'FEB': 42,
  'MAR': 48,
  'APR': 54
};

function parseCSVLine(line) {
  const result = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === ',' && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += char;
    }
  }
  result.push(current.trim());
  return result;
}

// Helper function to extract address from contact info
function extractAddress(contactInfo) {
  if (!contactInfo) return '';
  // Try to find address patterns (usually contains street number and city/zip)
  const addressMatch = contactInfo.match(/\d+\s+[^,]+(?:,\s*[^,]+)?/);
  return addressMatch ? addressMatch[0].trim() : '';
}

// Process each student row (rows 7 onwards with actual data)
const studentRows = [7, 9, 12, 14, 15, 20, 25, 26, 28, 30, 31, 41]; // Row numbers from CSV
const householdMap = new Map(); // Track households by address
let householdCounter = 1;

studentRows.forEach(rowNum => {
  if (rowNum >= lines.length) return;

  const line = lines[rowNum - 1]; // Array is 0-indexed
  const cols = parseCSVLine(line);

  const name = cols[0];
  if (!name || name === 'OLD STUDENTS' || name === 'TOTAL STUDENTS=') return;

  const contactInfo = cols[9] || '';
  const address = extractAddress(contactInfo);

  // Determine household - manual mappings for known households
  let household = '';

  // Known household: Harper and Brooklyn (from your notes)
  if (name === 'HARPER' || name === 'BROOKLYN') {
    household = 'Harper & Brooklyn Family';
  }
  // Known household: Miah and Harper (same contact in sheet)
  else if (name === 'MIAH' && contactInfo.includes('Adw3129@yahoo')) {
    household = 'Harper & Brooklyn Family';
  }
  // TWINS - will be split into separate students
  else if (name.includes('TWINS')) {
    household = 'Twins Family';
  }
  // Try to match by address for others
  else if (address) {
    if (!householdMap.has(address)) {
      householdMap.set(address, `Household ${householdCounter}`);
      householdCounter++;
    }
    household = householdMap.get(address);
  }

  // Extract student info
  const student = {
    Name: name,
    Age: cols[1] || '',
    Household: household,
    'Mon Time': cols[2] || '',
    'Tue Time': cols[3] || '',
    'Wed Time': cols[4] || '',
    'Thu Time': cols[5] || '',
    'Fri Time': cols[6] || '',
    Online: cols[7] || '',
    'In Person': cols[8] || '',
    'Contact Info': contactInfo,
    'Spanish Level': cols[10] || '',
    '$ Per Hour': cols[11] || '',
    'Starting Date': cols[12] || '',
    'Payment Schedule': 'Weekly', // Options: Weekly, Bi-Weekly, Monthly
    'Payment Method': '',
    Notes: cols[15] || ''
  };

  // Extract payment method from notes
  if (student.Notes) {
    if (student.Notes.toLowerCase().includes('venmo')) {
      student['Payment Method'] = 'Venmo';
    } else if (student.Notes.toLowerCase().includes('cash')) {
      student['Payment Method'] = 'Cash';
    }
  }

  students.push(student);

  // Extract payments from the payment columns
  // Payment columns start around column 14 onwards
  const paymentNotes = cols[14] || ''; // Column with payment info like "$200"

  // Parse month totals and weekly payments
  // Looking at row 9 (BELINDA) as example: has $200, $240 in columns 15, 16
  // and $50, 60, 60, 60 in subsequent columns

  // For simplicity, let's extract visible payments from OCT columns (18-23)
  const months = ['AUG', 'SEP', 'OCT', 'NOV', 'DEC', 'JAN', 'FEB', 'MAR', 'APR'];

  months.forEach(month => {
    const monthCol = monthColumns[month];
    if (!monthCol) return;

    // Check month total (first column of each month)
    const monthTotal = cols[monthCol];

    // Check weekly payments (columns monthCol+1 through monthCol+5)
    for (let week = 1; week <= 5; week++) {
      const weekCol = monthCol + week;
      const value = cols[weekCol];

      if (value && value !== '') {
        // Parse amount
        let amount = '';
        let status = 'Paid';
        let notes = '';

        if (value === 'X') {
          // Marked as paid but no amount - use per hour rate
          amount = student['$ Per Hour'];
          status = 'Paid';
        } else if (value === 'A') {
          status = 'Absent';
          notes = 'Absent';
        } else if (value.includes('Sick')) {
          status = 'Absent';
          notes = 'Sick';
        } else if (value.startsWith('$')) {
          amount = value.replace('$', '').trim();
          status = 'Paid';
        } else if (!isNaN(value) && value !== '') {
          amount = value;
          status = 'Paid';
        }

        if (amount || status === 'Absent') {
          payments.push({
            'Student Name': name,
            Date: '', // We don't have exact dates
            Month: month,
            Week: week,
            'Payment Type': 'Weekly', // Default to weekly, can be changed to Monthly later
            Amount: amount,
            Method: student['Payment Method'],
            'Session ID': '',
            Status: status,
            Notes: notes
          });
        }
      }
    }
  });
});

// Generate CSV content for Students sheet
function arrayToCSV(data) {
  if (data.length === 0) return '';

  const headers = Object.keys(data[0]);
  const rows = data.map(row =>
    headers.map(header => {
      const value = String(row[header] || '');
      // Escape quotes and wrap in quotes if contains comma
      if (value.includes(',') || value.includes('"') || value.includes('\n')) {
        return `"${value.replace(/"/g, '""')}"`;
      }
      return value;
    }).join(',')
  );

  return [headers.join(','), ...rows].join('\n');
}

// Sort students by household, then by name
students.sort((a, b) => {
  // First by household (empty households go to end)
  if (a.Household && !b.Household) return -1;
  if (!a.Household && b.Household) return 1;
  if (a.Household !== b.Household) {
    return a.Household.localeCompare(b.Household);
  }
  // Then by name within household
  return a.Name.localeCompare(b.Name);
});

// Write Students CSV
const studentsCSV = arrayToCSV(students);
fs.writeFileSync(path.join(__dirname, 'Students-Import.csv'), studentsCSV);
console.log(`✓ Created Students-Import.csv with ${students.length} students`);
console.log(`  - Identified ${householdCounter - 1} households`);

// Organize payments by month and add monthly totals
const monthOrder = ['AUG', 'SEP', 'OCT', 'NOV', 'DEC', 'JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL'];
const organizedPayments = [];

monthOrder.forEach(month => {
  const monthPayments = payments.filter(p => p.Month === month);

  if (monthPayments.length > 0) {
    // Calculate month total (only count payments with amounts, not absences)
    const monthTotal = monthPayments
      .filter(p => p.Amount && p.Status === 'Paid')
      .reduce((sum, p) => sum + parseFloat(p.Amount || 0), 0);

    // Sort month payments by week first, then student name
    monthPayments.sort((a, b) => {
      // First sort by week number
      const weekA = a.Week || 0;
      const weekB = b.Week || 0;
      if (weekA !== weekB) {
        return weekA - weekB;
      }
      // Then by student name
      return a['Student Name'].localeCompare(b['Student Name']);
    });

    // Add all payments for this month
    organizedPayments.push(...monthPayments);

    // Add blank row before total
    organizedPayments.push({
      'Student Name': '',
      Date: '',
      Month: '',
      Week: '',
      'Payment Type': '',
      Amount: '',
      Method: '',
      'Session ID': '',
      Status: '',
      Notes: ''
    });

    // Add month total row at the bottom
    organizedPayments.push({
      'Student Name': `--- ${month} TOTAL ---`,
      Date: '',
      Month: month,
      Week: '',
      'Payment Type': '',
      Amount: monthTotal > 0 ? monthTotal : '',
      Method: '',
      'Session ID': '',
      Status: 'MONTH TOTAL',
      Notes: ''
    });

    // Add blank row after month
    organizedPayments.push({
      'Student Name': '',
      Date: '',
      Month: '',
      Week: '',
      'Payment Type': '',
      Amount: '',
      Method: '',
      'Session ID': '',
      Status: '',
      Notes: ''
    });
  }
});

// Write Payments CSV with organized structure
const paymentsCSV = arrayToCSV(organizedPayments);
fs.writeFileSync(path.join(__dirname, 'Payments-Import.csv'), paymentsCSV);
console.log(`✓ Created Payments-Import.csv with ${payments.length} payment records organized by month`);

console.log('\nDone! You now have two files:');
console.log('1. Students-Import.csv - Import this into a "Students" tab');
console.log('2. Payments-Import.csv - Import this into a "Payments" tab (organized by month with totals)');
