'use client';

import { useState, useEffect } from 'react';
import { Student } from '@/types';
import StudentList from '@/components/StudentList';
import StudentDetail from '@/components/StudentDetail';
import HouseholdDetail from '@/components/HouseholdDetail';

export default function Home() {
  const [students, setStudents] = useState<Student[]>([]);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [selectedHousehold, setSelectedHousehold] = useState<{
    name: string;
    students: Student[];
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/students');
      if (!response.ok) throw new Error('Failed to fetch students');
      const data = await response.json();
      setStudents(data);
      setError(null);
    } catch (err) {
      setError('Failed to load students. Check your connection.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handlePaymentUpdate = async () => {
    // Refresh the student list after payment update
    const response = await fetch('/api/students');
    if (!response.ok) {
      console.error('Failed to fetch updated students');
      return;
    }
    const updatedStudents = await response.json();
    setStudents(updatedStudents);

    if (selectedStudent) {
      // Update the selected student data with fresh data
      const updatedStudent = updatedStudents.find((s: Student) => s.name === selectedStudent.name);
      if (updatedStudent) setSelectedStudent(updatedStudent);
    }
    if (selectedHousehold) {
      // Update the household student data with fresh data
      // Match by student names since household field might not match the group name
      const currentStudentNames = selectedHousehold.students.map(s => s.name);
      const updatedHouseholdStudents = updatedStudents.filter(
        (s: Student) => currentStudentNames.includes(s.name)
      );
      setSelectedHousehold({
        name: selectedHousehold.name,
        students: updatedHouseholdStudents,
      });
    }
  };

  const handleSelectHousehold = (household: string, householdStudents: Student[]) => {
    setSelectedHousehold({ name: household, students: householdStudents });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading students...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="text-center">
          <p className="text-red-600 mb-4">{error}</p>
          <button
            onClick={fetchStudents}
            className="bg-blue-500 text-white px-6 py-2 rounded-lg hover:bg-blue-600"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50">
      {selectedHousehold ? (
        <HouseholdDetail
          household={selectedHousehold.name}
          students={selectedHousehold.students}
          onBack={() => setSelectedHousehold(null)}
          onPaymentUpdate={handlePaymentUpdate}
        />
      ) : selectedStudent ? (
        <StudentDetail
          student={selectedStudent}
          onBack={() => setSelectedStudent(null)}
          onPaymentUpdate={handlePaymentUpdate}
        />
      ) : (
        <StudentList
          students={students}
          onSelectStudent={setSelectedStudent}
          onSelectHousehold={handleSelectHousehold}
          onStudentAdded={fetchStudents}
        />
      )}
    </main>
  );
}
