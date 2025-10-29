'use client';

import { useState } from 'react';
import { Student } from '@/types';
import toast from 'react-hot-toast';

interface HouseholdDetailProps {
  household: string;
  students: Student[];
  onBack: () => void;
  onPaymentUpdate: () => void;
}

export default function HouseholdDetail({
  household,
  students,
  onBack,
  onPaymentUpdate,
}: HouseholdDetailProps) {
  const [selectedMonth, setSelectedMonth] = useState('OCT');
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentType, setPaymentType] = useState<'week' | 'biweek' | 'month'>('week');
  const [selectedWeeks, setSelectedWeeks] = useState<number[]>([1]);
  const [amount, setAmount] = useState('');
  const [method, setMethod] = useState<'Cash' | 'Venmo'>('Cash');
  const [saving, setSaving] = useState(false);
  const [editingStudentId, setEditingStudentId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editAge, setEditAge] = useState('');
  const [editRate, setEditRate] = useState('');

  const months = ['AUG', 'SEP', 'OCT', 'NOV', 'DEC', 'JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL'];

  const handleEditStudent = (student: Student) => {
    setEditingStudentId(student.name);
    setEditName(student.name);
    setEditAge(student.age.toString());
    setEditRate(student.perHour.toString());
  };

  const handleSaveStudentEdit = async (student: Student, field: string, value: string) => {
    try {
      const response = await fetch('/api/students/update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentName: student.name,
          rowIndex: student.rowIndex,
          field,
          value,
        }),
      });

      if (!response.ok) throw new Error('Failed to update student');

      await onPaymentUpdate();
      const result = await response.json();
      if (!result.demo) {
        toast.success('Student updated successfully!');
      }
    } catch (error) {
      console.error(error);
      toast.error('Failed to update student. Please try again.');
    }
  };

  const handleSaveAllEdits = async (student: Student) => {
    if (editName !== student.name) {
      await handleSaveStudentEdit(student, 'name', editName);
    }
    if (editAge !== student.age.toString()) {
      await handleSaveStudentEdit(student, 'age', editAge);
    }
    if (editRate !== student.perHour.toString()) {
      await handleSaveStudentEdit(student, 'perHour', editRate);
    }
    setEditingStudentId(null);
  };

  const handleDeleteStudent = async (student: Student) => {
    if (!confirm(`Are you sure you want to delete ${student.name}? This cannot be undone.`)) {
      return;
    }

    try {
      const response = await fetch('/api/students/delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rowIndex: student.rowIndex,
        }),
      });

      if (!response.ok) throw new Error('Failed to delete student');

      toast.success('Student deleted successfully!');
      await onPaymentUpdate();

      // If this was the last student in the household, go back
      const remainingStudents = students.filter(s => s.name !== student.name);
      if (remainingStudents.length === 0) {
        onBack();
      }
    } catch (error) {
      console.error(error);
      toast.error('Failed to delete student. Please try again.');
    }
  };

  const handleDeletePayment = async () => {
    if (!confirm(`Delete payment for ${household} in ${selectedMonth}? This cannot be undone.`)) {
      return;
    }

    try {
      const response = await fetch('/api/payment/delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          groupName: household,
          month: selectedMonth,
        }),
      });

      if (!response.ok) throw new Error('Failed to delete payment');

      toast.success('Payment deleted successfully!');
      await onPaymentUpdate();
    } catch (error) {
      console.error(error);
      toast.error('Failed to delete payment. Please try again.');
    }
  };

  const handleSavePayment = async () => {
    if (!amount || parseFloat(amount) <= 0) {
      toast.error('Please enter a valid amount');
      return;
    }

    if (paymentType !== 'month' && selectedWeeks.length === 0) {
      toast.error('Please select at least one week');
      return;
    }

    setSaving(true);
    try {
      let actualPaymentType: 'Weekly' | 'Bi-Weekly' | 'Monthly' = 'Weekly';
      let weekNumber: number | undefined = selectedWeeks[0];

      if (paymentType === 'month') {
        actualPaymentType = 'Monthly';
        weekNumber = undefined;
      } else if (paymentType === 'biweek') {
        actualPaymentType = 'Bi-Weekly';
        weekNumber = selectedWeeks[0];
      } else {
        actualPaymentType = 'Weekly';
        weekNumber = selectedWeeks[0];
      }

      // Record payment once for the household group (not individual students)
      const response = await fetch('/api/payment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentName: household, // Send the group name (e.g., "Harper & Brooklyn")
          month: selectedMonth,
          week: weekNumber,
          paymentType: actualPaymentType,
          amount: parseFloat(amount),
          method,
          date: new Date().toLocaleDateString('en-US'),
          status: 'Paid',
          selectedWeeks: selectedWeeks,
        }),
      });

      if (!response.ok) throw new Error(`Failed to save payment for ${household}`);

      setShowPaymentModal(false);
      setAmount('');
      setSelectedWeeks([1]);
      await onPaymentUpdate();

      toast.success(`Payment recorded for ${household}!`);
    } catch (error) {
      console.error(error);
      toast.error('Failed to save payment. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-purple-500 text-white p-4 sticky top-0 z-10">
        <button
          onClick={onBack}
          className="flex items-center text-white hover:text-purple-100 mb-2"
        >
          <svg
            className="w-6 h-6 mr-2"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path d="M15 19l-7-7 7-7"></path>
          </svg>
          Back
        </button>
        <h1 className="text-2xl font-bold">{household}</h1>
        <p className="text-purple-100">{students.length} students</p>
      </div>

      <div className="max-w-2xl mx-auto p-4">
        {/* Students in Household */}
        <div className="bg-white rounded-lg shadow-md p-4 mb-4">
          <h2 className="text-lg font-semibold mb-3">Students</h2>
          <div className="space-y-3">
            {students.map((student) => (
              <div
                key={student.name}
                className="p-3 bg-gray-50 rounded border border-gray-200"
              >
                {editingStudentId === student.name ? (
                  // Edit Mode
                  <div className="space-y-2">
                    <div>
                      <label className="text-xs text-gray-600">Name</label>
                      <input
                        type="text"
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        className="w-full px-2 py-1 border rounded text-sm"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="text-xs text-gray-600">Age</label>
                        <input
                          type="number"
                          value={editAge}
                          onChange={(e) => setEditAge(e.target.value)}
                          className="w-full px-2 py-1 border rounded text-sm"
                        />
                      </div>
                      <div>
                        <label className="text-xs text-gray-600">Rate ($/hr)</label>
                        <input
                          type="number"
                          value={editRate}
                          onChange={(e) => setEditRate(e.target.value)}
                          className="w-full px-2 py-1 border rounded text-sm"
                        />
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleSaveAllEdits(student)}
                        className="flex-1 bg-green-500 text-white px-3 py-1 rounded text-sm hover:bg-green-600"
                      >
                        Save
                      </button>
                      <button
                        onClick={() => setEditingStudentId(null)}
                        className="flex-1 bg-gray-300 text-gray-700 px-3 py-1 rounded text-sm hover:bg-gray-400"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  // View Mode
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="font-medium text-gray-800">{student.name}</span>
                      <p className="text-sm text-gray-600">
                        Age: {student.age} • ${student.perHour}/hour • {student.paymentSchedule}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleEditStudent(student)}
                        className="text-xs bg-blue-500 text-white px-3 py-1 rounded hover:bg-blue-600"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDeleteStudent(student)}
                        className="text-xs bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Month Selector with Payment Status */}
        <div className="bg-white rounded-lg shadow-md p-4 mb-4">
          <div className="flex justify-between items-center mb-3">
            <h2 className="text-lg font-semibold">Select Month</h2>
            {students[0]?.payments[selectedMonth]?.monthTotal && (
              <div className="flex items-center gap-2">
                <span className="text-green-600 font-bold">
                  ${students[0].payments[selectedMonth].monthTotal} Paid
                </span>
                <button
                  onClick={handleDeletePayment}
                  className="text-xs bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded"
                >
                  Delete Payment
                </button>
              </div>
            )}
          </div>
          <div className="grid grid-cols-4 gap-2">
            {months.map((month) => {
              const monthTotal = students[0]?.payments[month]?.monthTotal;
              const isPaid = monthTotal && monthTotal > 0;

              return (
                <button
                  key={month}
                  onClick={() => setSelectedMonth(month)}
                  className={`py-2 px-3 rounded-lg font-medium transition-colors relative ${
                    selectedMonth === month
                      ? 'bg-purple-500 text-white'
                      : isPaid
                      ? 'bg-green-100 text-green-800 hover:bg-green-200 border-2 border-green-400'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  <div>{month}</div>
                  {isPaid && (
                    <div className={`text-xs font-bold mt-1 ${
                      selectedMonth === month ? 'text-white' : 'text-green-600'
                    }`}>
                      ${monthTotal}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Payment Buttons */}
        <div className="space-y-3">
          <button
            onClick={() => {
              setPaymentType('week');
              setShowPaymentModal(true);
            }}
            className="w-full bg-blue-500 text-white py-4 rounded-lg text-lg font-semibold hover:bg-blue-600 transition-colors shadow-md"
          >
            Record Weekly Payment for All
          </button>

          <button
            onClick={() => {
              setPaymentType('biweek');
              setShowPaymentModal(true);
            }}
            className="w-full bg-purple-500 text-white py-4 rounded-lg text-lg font-semibold hover:bg-purple-600 transition-colors shadow-md"
          >
            Record Bi-Weekly Payment for All
          </button>

          <button
            onClick={() => {
              setPaymentType('month');
              setShowPaymentModal(true);
            }}
            className="w-full bg-green-500 text-white py-4 rounded-lg text-lg font-semibold hover:bg-green-600 transition-colors shadow-md"
          >
            Record Monthly Payment for All
          </button>
        </div>
      </div>

      {/* Payment Modal */}
      {showPaymentModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full p-6 max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-bold mb-4">
              {paymentType === 'month'
                ? 'Monthly Payment'
                : paymentType === 'biweek'
                ? 'Bi-Weekly Payment'
                : 'Weekly Payment'}
            </h2>

            {/* Week Selector */}
            {paymentType !== 'month' && (
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {paymentType === 'week'
                    ? 'Select Week'
                    : 'Select Weeks - Click two weeks'}
                </label>
                <div className="grid grid-cols-5 gap-2">
                  {[1, 2, 3, 4, 5].map((week) => (
                    <button
                      key={week}
                      onClick={() => {
                        if (paymentType === 'week') {
                          // For weekly payments, only allow selecting one week
                          setSelectedWeeks([week]);
                        } else {
                          // For bi-weekly, allow toggle
                          if (selectedWeeks.includes(week)) {
                            setSelectedWeeks(selectedWeeks.filter(w => w !== week));
                          } else {
                            setSelectedWeeks([...selectedWeeks, week].sort());
                          }
                        }
                      }}
                      className={`py-2 rounded-lg font-medium ${
                        selectedWeeks.includes(week)
                          ? 'bg-blue-500 text-white'
                          : 'bg-gray-100 text-gray-700'
                      }`}
                    >
                      {week}
                    </button>
                  ))}
                </div>
                {selectedWeeks.length > 0 && (
                  <p className="text-sm text-gray-600 mt-2">
                    Selected: Week {selectedWeeks.join(', ')}
                  </p>
                )}
              </div>
            )}

            {/* Amount */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Amount
              </label>
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="Enter amount"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg text-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                autoFocus
              />
            </div>

            {/* Payment Method */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Payment Method
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => setMethod('Cash')}
                  className={`py-3 rounded-lg font-medium ${
                    method === 'Cash'
                      ? 'bg-purple-500 text-white'
                      : 'bg-gray-100 text-gray-700'
                  }`}
                >
                  Cash
                </button>
                <button
                  onClick={() => setMethod('Venmo')}
                  className={`py-3 rounded-lg font-medium ${
                    method === 'Venmo'
                      ? 'bg-purple-500 text-white'
                      : 'bg-gray-100 text-gray-700'
                  }`}
                >
                  Venmo
                </button>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3">
              <button
                onClick={() => {
                  setShowPaymentModal(false);
                  setAmount('');
                  setSelectedWeeks([1]);
                }}
                className="flex-1 bg-gray-200 text-gray-700 py-3 rounded-lg font-semibold hover:bg-gray-300"
                disabled={saving}
              >
                Cancel
              </button>
              <button
                onClick={handleSavePayment}
                className="flex-1 bg-purple-500 text-white py-3 rounded-lg font-semibold hover:bg-purple-600 disabled:bg-purple-300"
                disabled={saving}
              >
                {saving ? 'Saving...' : 'Save'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
