'use client';

import { useState } from 'react';
import { Student } from '@/types';
import toast from 'react-hot-toast';

interface StudentDetailProps {
  student: Student;
  onBack: () => void;
  onPaymentUpdate: () => void;
}

export default function StudentDetail({
  student,
  onBack,
  onPaymentUpdate,
}: StudentDetailProps) {
  const [selectedMonth, setSelectedMonth] = useState('OCT'); // Default to current month
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentType, setPaymentType] = useState<'week' | 'biweek' | 'month'>('week');
  const [selectedWeeks, setSelectedWeeks] = useState<number[]>([1]); // Changed to array
  const [amount, setAmount] = useState('');
  const [method, setMethod] = useState<'Cash' | 'Venmo'>('Cash');
  const [saving, setSaving] = useState(false);

  // Editing states
  const [editingHousehold, setEditingHousehold] = useState(false);
  const [householdValue, setHouseholdValue] = useState(student.household);
  const [editingSchedule, setEditingSchedule] = useState(false);
  const [editingName, setEditingName] = useState(false);
  const [nameValue, setNameValue] = useState(student.name);
  const [editingAge, setEditingAge] = useState(false);
  const [ageValue, setAgeValue] = useState(student.age.toString());
  const [editingRate, setEditingRate] = useState(false);
  const [rateValue, setRateValue] = useState(student.perHour.toString());

  const months = ['AUG', 'SEP', 'OCT', 'NOV', 'DEC', 'JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL'];
  const monthPayments = student.payments[selectedMonth] || {};

  const handleUpdateField = async (field: string, value: string) => {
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

      await onPaymentUpdate(); // Refresh data

      const result = await response.json();
      if (!result.demo) {
        toast.success('Student updated successfully!');
      }
    } catch (error) {
      console.error(error);
      toast.error('Failed to update student. Please try again.');
    }
  };

  const handleSaveHousehold = async () => {
    await handleUpdateField('household', householdValue);
    setEditingHousehold(false);
  };

  const handleUpdateSchedule = async (schedule: 'Weekly' | 'Bi-Weekly' | 'Monthly') => {
    await handleUpdateField('paymentSchedule', schedule);
    setEditingSchedule(false);
  };

  const handleSaveName = async () => {
    await handleUpdateField('name', nameValue);
    setEditingName(false);
  };

  const handleSaveAge = async () => {
    await handleUpdateField('age', ageValue);
    setEditingAge(false);
  };

  const handleSaveRate = async () => {
    await handleUpdateField('perHour', rateValue);
    setEditingRate(false);
  };

  const handleDeleteStudent = async () => {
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
      onBack(); // Go back to student list
      await onPaymentUpdate(); // Refresh data
    } catch (error) {
      console.error(error);
      toast.error('Failed to delete student. Please try again.');
    }
  };

  const handleDeletePayment = async () => {
    // Determine group name for this student
    const studentNameUpper = student.name.toUpperCase();
    let groupName = student.name;

    if (['HARPER', 'BROOKLYN'].includes(studentNameUpper)) {
      groupName = 'Harper & Brooklyn';
    } else if (['MIAH', 'LEA', 'NOAH', 'NOAH/LEA'].includes(studentNameUpper)) {
      groupName = 'Miah, Lea & Noah';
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

    if (!confirm(`Delete payment for ${groupName} in ${selectedMonth}? This cannot be undone.`)) {
      return;
    }

    try {
      const response = await fetch('/api/payment/delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          groupName: groupName,
          month: selectedMonth,
        }),
      });

      if (!response.ok) throw new Error('Failed to delete payment');

      toast.success('Payment deleted successfully!');
      await onPaymentUpdate(); // Refresh data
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
      // Determine the actual payment type based on which button was clicked
      let actualPaymentType: 'Weekly' | 'Bi-Weekly' | 'Monthly' = 'Weekly';
      let weekNumber: number | undefined = selectedWeeks[0]; // Use first selected week

      if (paymentType === 'month') {
        actualPaymentType = 'Monthly';
        weekNumber = undefined; // Monthly payments don't have week numbers
      } else if (paymentType === 'biweek') {
        actualPaymentType = 'Bi-Weekly';
        weekNumber = selectedWeeks[0]; // Use first week for bi-weekly
      } else {
        actualPaymentType = 'Weekly';
        weekNumber = selectedWeeks[0]; // Use first week for weekly
      }

      const response = await fetch('/api/payment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentName: student.name,
          month: selectedMonth,
          week: weekNumber,
          paymentType: actualPaymentType,
          amount: parseFloat(amount),
          method,
          date: new Date().toLocaleDateString('en-US'),
          status: 'Paid',
          selectedWeeks: selectedWeeks, // Send all selected weeks
        }),
      });

      if (!response.ok) throw new Error('Failed to save payment');

      const result = await response.json();

      setShowPaymentModal(false);
      setAmount('');
      setSelectedWeeks([1]); // Reset to default
      await onPaymentUpdate();

      if (result.demo) {
        toast.success('Demo Mode: Payment recorded!', {
          duration: 4000,
        });
      } else {
        toast.success('Payment saved to Google Sheets!');
      }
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
      <div className="bg-blue-500 text-white p-4 sticky top-0 z-10">
        <button
          onClick={onBack}
          className="flex items-center text-white hover:text-blue-100 mb-2"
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

        {/* Student Name - Editable */}
        <div className="flex items-center gap-2 mb-2">
          {!editingName ? (
            <>
              <h1 className="text-2xl font-bold">{student.name}</h1>
              <button
                onClick={() => setEditingName(true)}
                className="text-xs bg-blue-600 hover:bg-blue-700 px-2 py-1 rounded"
              >
                Edit
              </button>
            </>
          ) : (
            <>
              <input
                type="text"
                value={nameValue}
                onChange={(e) => setNameValue(e.target.value)}
                className="text-2xl font-bold px-2 py-1 rounded text-gray-800"
              />
              <button
                onClick={handleSaveName}
                className="text-xs bg-green-600 hover:bg-green-700 px-2 py-1 rounded"
              >
                Save
              </button>
              <button
                onClick={() => {
                  setEditingName(false);
                  setNameValue(student.name);
                }}
                className="text-xs bg-gray-600 hover:bg-gray-700 px-2 py-1 rounded"
              >
                Cancel
              </button>
            </>
          )}
        </div>

        {/* Age and Rate - Editable */}
        <div className="flex items-center gap-4 text-blue-100">
          {/* Age */}
          <div className="flex items-center gap-2">
            {!editingAge ? (
              <>
                <span>Age: {student.age}</span>
                <button
                  onClick={() => setEditingAge(true)}
                  className="text-xs bg-blue-600 hover:bg-blue-700 px-2 py-1 rounded"
                >
                  Edit
                </button>
              </>
            ) : (
              <>
                <input
                  type="number"
                  value={ageValue}
                  onChange={(e) => setAgeValue(e.target.value)}
                  className="w-20 px-2 py-1 rounded text-gray-800"
                />
                <button
                  onClick={handleSaveAge}
                  className="text-xs bg-green-600 hover:bg-green-700 px-2 py-1 rounded"
                >
                  Save
                </button>
                <button
                  onClick={() => {
                    setEditingAge(false);
                    setAgeValue(student.age.toString());
                  }}
                  className="text-xs bg-gray-600 hover:bg-gray-700 px-2 py-1 rounded"
                >
                  Cancel
                </button>
              </>
            )}
          </div>

          <span>•</span>

          {/* Rate */}
          <div className="flex items-center gap-2">
            {!editingRate ? (
              <>
                <span>${student.perHour}/hour</span>
                <button
                  onClick={() => setEditingRate(true)}
                  className="text-xs bg-blue-600 hover:bg-blue-700 px-2 py-1 rounded"
                >
                  Edit
                </button>
              </>
            ) : (
              <>
                <span>$</span>
                <input
                  type="number"
                  value={rateValue}
                  onChange={(e) => setRateValue(e.target.value)}
                  className="w-20 px-2 py-1 rounded text-gray-800"
                />
                <span>/hour</span>
                <button
                  onClick={handleSaveRate}
                  className="text-xs bg-green-600 hover:bg-green-700 px-2 py-1 rounded"
                >
                  Save
                </button>
                <button
                  onClick={() => {
                    setEditingRate(false);
                    setRateValue(student.perHour.toString());
                  }}
                  className="text-xs bg-gray-600 hover:bg-gray-700 px-2 py-1 rounded"
                >
                  Cancel
                </button>
              </>
            )}
          </div>
        </div>

        {/* Household - Editable */}
        <div className="mt-2 flex items-center gap-2">
          {!editingHousehold ? (
            <>
              <span className="text-sm text-blue-100">
                {student.household || 'No household'}
              </span>
              <button
                onClick={() => setEditingHousehold(true)}
                className="text-xs bg-blue-600 hover:bg-blue-700 px-2 py-1 rounded"
              >
                Edit Household
              </button>
            </>
          ) : (
            <>
              <input
                type="text"
                value={householdValue}
                onChange={(e) => setHouseholdValue(e.target.value)}
                className="text-sm px-2 py-1 rounded text-gray-800"
                placeholder="Enter household name"
              />
              <button
                onClick={handleSaveHousehold}
                className="text-xs bg-green-600 hover:bg-green-700 px-2 py-1 rounded"
              >
                Save
              </button>
              <button
                onClick={() => {
                  setEditingHousehold(false);
                  setHouseholdValue(student.household);
                }}
                className="text-xs bg-gray-600 hover:bg-gray-700 px-2 py-1 rounded"
              >
                Cancel
              </button>
            </>
          )}
        </div>

        {/* Payment Schedule - Editable */}
        <div className="mt-2 flex items-center gap-2">
          {!editingSchedule ? (
            <>
              <span className="text-sm text-blue-100">
                {student.paymentSchedule}
              </span>
              <button
                onClick={() => setEditingSchedule(true)}
                className="text-xs bg-blue-600 hover:bg-blue-700 px-2 py-1 rounded"
              >
                Change Schedule
              </button>
            </>
          ) : (
            <div className="flex gap-2">
              <button
                onClick={() => handleUpdateSchedule('Weekly')}
                className="text-xs bg-green-600 hover:bg-green-700 px-3 py-1 rounded"
              >
                Weekly
              </button>
              <button
                onClick={() => handleUpdateSchedule('Bi-Weekly')}
                className="text-xs bg-green-600 hover:bg-green-700 px-3 py-1 rounded"
              >
                Bi-Weekly
              </button>
              <button
                onClick={() => handleUpdateSchedule('Monthly')}
                className="text-xs bg-green-600 hover:bg-green-700 px-3 py-1 rounded"
              >
                Monthly
              </button>
              <button
                onClick={() => setEditingSchedule(false)}
                className="text-xs bg-gray-600 hover:bg-gray-700 px-2 py-1 rounded"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="max-w-2xl mx-auto p-4">
        {/* Month Selector */}
        <div className="bg-white rounded-lg shadow-md p-4 mb-4">
          <div className="flex justify-between items-center mb-3">
            <h2 className="text-lg font-semibold">Select Month</h2>
            {student.payments[selectedMonth]?.monthTotal && (
              <span className="text-green-600 font-bold text-lg">
                Total: ${student.payments[selectedMonth].monthTotal}
              </span>
            )}
          </div>
          <div className="grid grid-cols-4 gap-2">
            {months.map((month) => {
              const monthTotal = student.payments[month]?.monthTotal;
              const isPaid = monthTotal && monthTotal > 0;

              return (
                <button
                  key={month}
                  onClick={() => setSelectedMonth(month)}
                  className={`py-2 px-3 rounded-lg font-medium transition-colors relative ${
                    selectedMonth === month
                      ? 'bg-blue-500 text-white'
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

        {/* Payment Summary */}
        <div className="bg-white rounded-lg shadow-md p-4 mb-4">
          <h2 className="text-lg font-semibold mb-3">
            {selectedMonth} Payments
          </h2>

          {/* Month Total */}
          <div className="border-b pb-3 mb-3">
            <div className="flex justify-between items-center">
              <div>
                <span className="font-medium text-gray-700">Month Total</span>
                {monthPayments.monthTotal && (
                  <button
                    onClick={handleDeletePayment}
                    className="ml-3 text-xs bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded"
                  >
                    Delete Payment
                  </button>
                )}
              </div>
              <span className="text-xl font-bold text-green-600">
                {monthPayments.monthTotal ? `$${monthPayments.monthTotal}` : '-'}
              </span>
            </div>
          </div>

          {/* Weekly Payments */}
          <div className="space-y-2">
            {[1, 2, 3, 4, 5].map((week) => {
              const weekKey = `week${week}` as keyof typeof monthPayments;
              const paid = monthPayments[weekKey];
              return (
                <div
                  key={week}
                  className="flex justify-between items-center py-2 px-3 bg-gray-50 rounded"
                >
                  <span className="text-gray-700">Week {week}</span>
                  <span
                    className={`font-semibold ${
                      paid ? 'text-green-600' : 'text-gray-400'
                    }`}
                  >
                    {paid ? `$${paid}` : 'Not paid'}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Payment Buttons - Show primary button based on student's schedule */}
        <div className="space-y-3">
          {/* Primary payment button based on student's schedule */}
          {student.paymentSchedule === 'Weekly' && (
            <button
              onClick={() => {
                setPaymentType('week');
                setShowPaymentModal(true);
              }}
              className="w-full bg-blue-500 text-white py-4 rounded-lg text-lg font-semibold hover:bg-blue-600 transition-colors shadow-md"
            >
              Record Weekly Payment
            </button>
          )}

          {student.paymentSchedule === 'Bi-Weekly' && (
            <button
              onClick={() => {
                setPaymentType('biweek');
                setShowPaymentModal(true);
              }}
              className="w-full bg-purple-500 text-white py-4 rounded-lg text-lg font-semibold hover:bg-purple-600 transition-colors shadow-md"
            >
              Record Bi-Weekly Payment
            </button>
          )}

          {student.paymentSchedule === 'Monthly' && (
            <button
              onClick={() => {
                setPaymentType('month');
                setShowPaymentModal(true);
              }}
              className="w-full bg-green-500 text-white py-4 rounded-lg text-lg font-semibold hover:bg-green-600 transition-colors shadow-md"
            >
              Record Monthly Payment
            </button>
          )}

          {/* Alternative payment options (smaller buttons) */}
          <details className="text-sm">
            <summary className="cursor-pointer text-gray-600 hover:text-gray-800 text-center py-2">
              Other payment options
            </summary>
            <div className="space-y-2 mt-2">
              {student.paymentSchedule !== 'Weekly' && (
                <button
                  onClick={() => {
                    setPaymentType('week');
                    setShowPaymentModal(true);
                  }}
                  className="w-full bg-blue-400 text-white py-2 rounded-lg text-sm font-medium hover:bg-blue-500"
                >
                  Record Weekly Payment
                </button>
              )}

              {student.paymentSchedule !== 'Bi-Weekly' && (
                <button
                  onClick={() => {
                    setPaymentType('biweek');
                    setShowPaymentModal(true);
                  }}
                  className="w-full bg-purple-400 text-white py-2 rounded-lg text-sm font-medium hover:bg-purple-500"
                >
                  Record Bi-Weekly Payment
                </button>
              )}

              {student.paymentSchedule !== 'Monthly' && (
                <button
                  onClick={() => {
                    setPaymentType('month');
                    setShowPaymentModal(true);
                  }}
                  className="w-full bg-green-400 text-white py-2 rounded-lg text-sm font-medium hover:bg-green-500"
                >
                  Record Monthly Payment
                </button>
              )}
            </div>
          </details>

          {/* Delete Student Button */}
          <button
            onClick={handleDeleteStudent}
            className="w-full bg-red-500 text-white py-4 rounded-lg text-lg font-semibold hover:bg-red-600 transition-colors shadow-md mt-6"
          >
            Delete Student
          </button>
        </div>
      </div>

      {/* Payment Modal */}
      {showPaymentModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <h2 className="text-xl font-bold mb-4">
              {paymentType === 'month'
                ? 'Monthly Payment'
                : paymentType === 'biweek'
                ? 'Bi-Weekly Payment'
                : 'Weekly Payment'}
            </h2>

            {/* Show week selector for weekly and bi-weekly payments */}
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

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Amount
              </label>
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="Enter amount"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg text-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                autoFocus
              />
            </div>

            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Payment Method
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => setMethod('Cash')}
                  className={`py-3 rounded-lg font-medium ${
                    method === 'Cash'
                      ? 'bg-blue-500 text-white'
                      : 'bg-gray-100 text-gray-700'
                  }`}
                >
                  Cash
                </button>
                <button
                  onClick={() => setMethod('Venmo')}
                  className={`py-3 rounded-lg font-medium ${
                    method === 'Venmo'
                      ? 'bg-blue-500 text-white'
                      : 'bg-gray-100 text-gray-700'
                  }`}
                >
                  Venmo
                </button>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => {
                  setShowPaymentModal(false);
                  setAmount('');
                }}
                className="flex-1 bg-gray-200 text-gray-700 py-3 rounded-lg font-semibold hover:bg-gray-300"
                disabled={saving}
              >
                Cancel
              </button>
              <button
                onClick={handleSavePayment}
                className="flex-1 bg-blue-500 text-white py-3 rounded-lg font-semibold hover:bg-blue-600 disabled:bg-blue-300"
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
