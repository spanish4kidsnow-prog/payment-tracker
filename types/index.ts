export interface Student {
  name: string;
  age: number;
  household: string;
  monday?: string;
  tuesday?: string;
  wednesday?: string;
  thursday?: string;
  friday?: string;
  online: string;
  inPerson: string;
  contactInfo: string;
  spanishLevel: string;
  perHour: number;
  startingDate: string;
  paymentSchedule: 'Weekly' | 'Bi-Weekly' | 'Monthly';
  paymentMethod: string;
  notes: string;
  payments: MonthlyPayments;
  rowIndex: number; // Track which row in the Students sheet
}

export interface MonthlyPayments {
  [month: string]: {
    monthTotal?: number;
    week1?: number;
    week2?: number;
    week3?: number;
    week4?: number;
    week5?: number;
  };
}

export interface PaymentRecord {
  studentName: string;
  date: string;
  month: string;
  week: number | null;
  paymentType: 'Weekly' | 'Bi-Weekly' | 'Monthly';
  amount: number;
  method: string;
  sessionId: string;
  status: 'Paid' | 'Absent' | 'MONTH TOTAL';
  notes: string;
}

export interface PaymentUpdate {
  studentName: string;
  month: string;
  week?: number;
  paymentType: 'Weekly' | 'Bi-Weekly' | 'Monthly';
  amount: number;
  method: 'Cash' | 'Venmo';
  date?: string;
  sessionId?: string;
  status?: 'Paid' | 'Absent';
  notes?: string;
  selectedWeeks?: number[]; // Array of selected weeks
}
