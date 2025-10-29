'use client';

import { useState } from 'react';
import { Student } from '@/types';
import toast from 'react-hot-toast';

interface StudentListProps {
  students: Student[];
  onSelectStudent: (student: Student) => void;
  onSelectHousehold?: (household: string, students: Student[]) => void;
  onStudentAdded?: () => void;
}

export default function StudentList({ students, onSelectStudent, onSelectHousehold, onStudentAdded }: StudentListProps) {
  const [showAddModal, setShowAddModal] = useState(false);
  const [newStudentName, setNewStudentName] = useState('');
  const [newStudentAge, setNewStudentAge] = useState('');
  const [newStudentRate, setNewStudentRate] = useState('');
  const [newStudentSchedule, setNewStudentSchedule] = useState<'Weekly' | 'Bi-Weekly' | 'Monthly'>('Weekly');
  const [newStudentHousehold, setNewStudentHousehold] = useState('');
  const [saving, setSaving] = useState(false);

  const handleAddStudent = async () => {
    if (!newStudentName) {
      toast.error('Please enter a student name');
      return;
    }

    setSaving(true);
    try {
      const response = await fetch('/api/students/add', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newStudentName,
          age: newStudentAge ? parseInt(newStudentAge) : 0,
          perHour: newStudentRate ? parseFloat(newStudentRate) : 0,
          paymentSchedule: newStudentSchedule,
          household: newStudentHousehold,
        }),
      });

      if (!response.ok) throw new Error('Failed to add student');

      toast.success('Student added successfully!');
      setShowAddModal(false);
      setNewStudentName('');
      setNewStudentAge('');
      setNewStudentRate('');
      setNewStudentSchedule('Weekly');
      setNewStudentHousehold('');

      if (onStudentAdded) await onStudentAdded();
    } catch (error) {
      console.error(error);
      toast.error('Failed to add student. Please try again.');
    } finally {
      setSaving(false);
    }
  };
  // Define the display order with group numbers
  const groupOrder = [
    { name: 'Harper & Brooklyn', number: 1, studentNames: ['HARPER', 'BROOKLYN'] },
    { name: 'Miah & Twins', number: 2, studentNames: ['MIAH', 'LEA', 'NOAH', 'NOAH/LEA'] },
    { name: 'Elle', number: 3, studentNames: ['ELLE'] },
    { name: 'Belinda', number: 4, studentNames: ['BELINDA'] },
    { name: 'Jace', number: 5, studentNames: ['JACE'] },
    { name: 'Elizabeth', number: 6, studentNames: ['ELIZABETH'] },
    { name: 'Gage & Kayla', number: 7, studentNames: ['GAGE', 'KAYLA'] },
    { name: 'Willa', number: 8, studentNames: ['WILLA'] },
  ];

  // Create groups based on the defined order
  const orderedGroups = groupOrder.map(group => {
    const groupStudents = students.filter(student =>
      group.studentNames.some(name => student.name.toUpperCase().includes(name))
    );
    return {
      ...group,
      students: groupStudents,
    };
  }).filter(group => group.students.length > 0);

  // Find students that don't match any predefined group (new students)
  const assignedStudentNames = new Set(
    orderedGroups.flatMap(group => group.students.map(s => s.name))
  );

  const unassignedStudents = students.filter(student => !assignedStudentNames.has(student.name));

  // Add unassigned students as individual groups at the end
  const unassignedGroups = unassignedStudents.map((student, index) => ({
    name: student.name.trim(),
    number: groupOrder.length + index + 1,
    studentNames: [student.name.toUpperCase().trim()],
    students: [student],
  }));

  // Combine ordered groups with unassigned students
  const allGroups = [...orderedGroups, ...unassignedGroups];

  return (
    <div className="max-w-2xl mx-auto p-4">
      {/* Demo Mode Banner */}
      <div className="bg-yellow-100 border-l-4 border-yellow-500 text-yellow-700 p-4 mb-4 rounded">
        <p className="font-bold">Demo Mode</p>
        <p className="text-sm">Using sample data. Connect your Google Sheet to see real students.</p>
      </div>

      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800">My Students</h1>
        <button
          onClick={() => setShowAddModal(true)}
          className="bg-green-500 text-white px-4 py-2 rounded-lg font-semibold hover:bg-green-600 transition-colors shadow-md"
        >
          + Add Student
        </button>
      </div>

      {/* Student Groups in Order */}
      <div className="space-y-3">
        {allGroups.map((group) => (
          <button
            key={group.number}
            onClick={() => {
              if (group.students.length > 1) {
                // Multiple students - go to household view
                onSelectHousehold && onSelectHousehold(group.name, group.students);
              } else {
                // Single student - go to student view
                onSelectStudent(group.students[0]);
              }
            }}
            className={`w-full bg-white rounded-lg shadow-md p-4 hover:shadow-lg transition-shadow text-left ${
              group.students.length > 1 ? 'border-l-4 border-purple-500' : ''
            }`}
          >
            <div className="flex justify-between items-start">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <span className={`text-lg font-bold ${
                    group.students.length > 1 ? 'text-purple-700' : 'text-gray-800'
                  }`}>
                    {group.number}.
                  </span>
                  <h2 className={`text-xl font-bold ${
                    group.students.length > 1 ? 'text-purple-700' : 'text-gray-800'
                  }`}>
                    {group.name}
                  </h2>
                  {group.students.length > 1 && (
                    <span className="text-xs bg-purple-100 text-purple-800 px-2 py-1 rounded">
                      {group.students.length} students
                    </span>
                  )}
                </div>
                {group.students.length === 1 && (
                  <p className="text-sm text-gray-600">
                    Age: {group.students[0].age} • ${group.students[0].perHour}/hour • {group.students[0].paymentSchedule}
                  </p>
                )}
              </div>
              <div className="text-gray-400">
                <svg
                  className="w-6 h-6"
                  fill="none"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path d="M9 5l7 7-7 7"></path>
                </svg>
              </div>
            </div>
          </button>
        ))}
      </div>

      {students.length === 0 && (
        <div className="text-center py-12 text-gray-500">
          No students found
        </div>
      )}

      {/* Add Student Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <h2 className="text-xl font-bold mb-4">Add New Student</h2>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Name *
                </label>
                <input
                  type="text"
                  value={newStudentName}
                  onChange={(e) => setNewStudentName(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  placeholder="Student name"
                  autoFocus
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Age
                </label>
                <input
                  type="number"
                  value={newStudentAge}
                  onChange={(e) => setNewStudentAge(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  placeholder="Age"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Rate ($/hour)
                </label>
                <input
                  type="number"
                  value={newStudentRate}
                  onChange={(e) => setNewStudentRate(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  placeholder="Hourly rate"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Payment Schedule
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(['Weekly', 'Bi-Weekly', 'Monthly'] as const).map((schedule) => (
                    <button
                      key={schedule}
                      onClick={() => setNewStudentSchedule(schedule)}
                      className={`py-2 rounded-lg font-medium ${
                        newStudentSchedule === schedule
                          ? 'bg-blue-500 text-white'
                          : 'bg-gray-100 text-gray-700'
                      }`}
                    >
                      {schedule}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Household (optional)
                </label>
                <input
                  type="text"
                  value={newStudentHousehold}
                  onChange={(e) => setNewStudentHousehold(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  placeholder="e.g., Smith Family"
                />
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => {
                  setShowAddModal(false);
                  setNewStudentName('');
                  setNewStudentAge('');
                  setNewStudentRate('');
                  setNewStudentSchedule('Weekly');
                  setNewStudentHousehold('');
                }}
                className="flex-1 bg-gray-200 text-gray-700 py-3 rounded-lg font-semibold hover:bg-gray-300"
                disabled={saving}
              >
                Cancel
              </button>
              <button
                onClick={handleAddStudent}
                className="flex-1 bg-green-500 text-white py-3 rounded-lg font-semibold hover:bg-green-600 disabled:bg-green-300"
                disabled={saving}
              >
                {saving ? 'Adding...' : 'Add Student'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
