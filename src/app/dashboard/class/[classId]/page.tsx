'use client';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { schoolData, attendanceRecords } from '@/lib/data';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { CalendarDays, Users, CheckCircle } from 'lucide-react';

export default function ClassAttendance() {
  const params = useParams();
  const router = useRouter();
  const classId = params.classId as string;
  
  // Find the class based on the classId from URL
  const currentClass = schoolData.find(cls => cls.id === classId);
  
  // State to track present students and submission status
  const [presentStudents, setPresentStudents] = useState<Set<string>>(new Set());
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [selectedDate, setSelectedDate] = useState<string>(
    new Date().toISOString().split('T')[0] // Today's date in YYYY-MM-DD format
  );
  
  // Check if attendance already exists for today
  const existingAttendance = attendanceRecords.find(
    record => record.classId === classId && record.date === selectedDate
  );
  
  // Handle checkbox change
  const handleAttendanceChange = (studentId: string, isPresent: boolean) => {
    const newPresentStudents = new Set(presentStudents);
    if (isPresent) {
      newPresentStudents.add(studentId);
    } else {
      newPresentStudents.delete(studentId);
    }
    setPresentStudents(newPresentStudents);
  };
  
  // Handle submit attendance
  const handleSubmitAttendance = async () => {
    if (!currentClass) return;
    
    setIsSubmitting(true);
    
    try {
      const presentStudentIds = Array.from(presentStudents);
      
      // Create new attendance record
      const newRecord = {
        id: `att${Date.now()}`, // Simple ID generation
        classId: classId,
        date: selectedDate,
        presentStudentIds: presentStudentIds,
        totalStudents: currentClass.students.length,
      };
      
      // In a real app, this would be an API call
      // For now, we'll just log and show success message
      console.log('Attendance Record Saved:', newRecord);
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setIsSubmitted(true);
      
      // Reset form after 3 seconds
      setTimeout(() => {
        setIsSubmitted(false);
        setPresentStudents(new Set());
      }, 3000);
      
    } catch (error) {
      console.error('Error saving attendance:', error);
      alert('Error saving attendance. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };
  
  // Handle select all/none
  const handleSelectAll = () => {
    if (currentClass) {
      const allStudentIds = new Set(currentClass.students.map(s => s.id));
      setPresentStudents(allStudentIds);
    }
  };
  
  const handleSelectNone = () => {
    setPresentStudents(new Set());
  };
  
  if (!currentClass) {
    return (
      <div className="p-8">
        <h1 className="text-2xl font-bold text-red-400">Class not found</h1>
      </div>
    );
  }
  
  return (
    <div className="space-y-8">
      {/* Header with Breadcrumb */}
      <div className="flex items-center justify-between">
        <div>
          <nav className="text-sm text-gray-500 mb-2">
            <Link href="/dashboard" className="hover:text-blue-600 transition-colors">Dashboard</Link> 
            <span className="mx-2">›</span> 
            <span className="text-gray-900">{currentClass.name}</span>
          </nav>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-2">
            📚 {currentClass.name} Attendance
          </h1>
          <p className="text-gray-600 text-lg">
            Mark attendance for {currentClass.students.length} students
          </p>
        </div>
        
        <div className="text-right">
          <div className="text-2xl font-bold text-gray-900">
            {new Date().toLocaleDateString('en-US', { 
              weekday: 'long', 
              year: 'numeric', 
              month: 'long', 
              day: 'numeric' 
            })}
          </div>
          <div className="text-gray-600">Today&apos;s Date</div>
        </div>
      </div>
      
      {/* Date and Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white border-0">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 bg-transparent">
            <CardTitle className="text-sm font-medium text-blue-100">Date</CardTitle>
            <CalendarDays className="h-4 w-4 text-blue-200" />
          </CardHeader>
          <CardContent className="bg-transparent">
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="text-lg font-bold bg-transparent border-2 border-blue-300 rounded-lg px-3 py-2 text-white placeholder-blue-200 focus:outline-none focus:border-white"
            />
            {existingAttendance && (
              <p className="text-xs text-blue-200 mt-1">
                ⚠️ Attendance already recorded
              </p>
            )}
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-500 to-green-600 text-white border-0">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 bg-transparent">
            <CardTitle className="text-sm font-medium text-green-100">Present Today</CardTitle>
            <Users className="h-4 w-4 text-green-200" />
          </CardHeader>
          <CardContent className="bg-transparent">
            <div className="text-3xl font-bold text-white">{presentStudents.size}</div>
            <p className="text-xs text-green-200">
              out of {currentClass.students.length} students
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-500 to-purple-600 text-white border-0">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 bg-transparent">
            <CardTitle className="text-sm font-medium text-purple-100">Attendance Rate</CardTitle>
            <CheckCircle className="h-4 w-4 text-purple-200" />
          </CardHeader>
          <CardContent className="bg-transparent">
            <div className="text-3xl font-bold text-white">
              {currentClass.students.length > 0 
                ? Math.round((presentStudents.size / currentClass.students.length) * 100)
                : 0}%
            </div>
            <p className="text-xs text-purple-200">
              Current selection
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Success Message */}
      {isSubmitted && (
        <Card className="bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-300">
          <CardContent className="flex items-center gap-3 pt-6">
            <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center">
              <CheckCircle className="h-6 w-6 text-white" />
            </div>
            <div>
              <h3 className="text-green-800 font-bold text-lg">Success! 🎉</h3>
              <p className="text-green-700">
                Attendance submitted for {presentStudents.size} students on {new Date(selectedDate).toLocaleDateString()}
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Quick Actions */}
      <Card className="bg-gradient-to-r from-gray-50 to-white border-2">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            ⚡ Quick Actions
          </CardTitle>
          <CardDescription>Quickly mark attendance for all students</CardDescription>
        </CardHeader>
        <CardContent className="flex gap-3">
          <Button 
            onClick={handleSelectAll}
            disabled={isSubmitting}
            className="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700"
          >
            ✅ Mark All Present
          </Button>
          <Button 
            variant="outline" 
            onClick={handleSelectNone}
            disabled={isSubmitting}
            className="border-2 hover:bg-red-50 hover:border-red-300"
          >
            ❌ Mark All Absent
          </Button>
        </CardContent>
      </Card>
      
      {/* Attendance Table */}
      <Card className="overflow-hidden">
        <CardHeader className="bg-gradient-to-r from-blue-50 to-purple-50">
          <CardTitle className="flex items-center gap-2">
            👥 Student Attendance
          </CardTitle>
          <CardDescription>
            Mark individual student attendance for {new Date(selectedDate).toLocaleDateString('en-US', { 
              weekday: 'long', 
              year: 'numeric', 
              month: 'long', 
              day: 'numeric' 
            })}
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="bg-gray-50">
                <TableHead className="font-bold text-gray-900">Roll No</TableHead>
                <TableHead className="font-bold text-gray-900">Student Name</TableHead>
                <TableHead className="font-bold text-gray-900 text-center">Mark Present</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {currentClass.students.map((student, index) => (
                <TableRow 
                  key={student.id} 
                  className={`${index % 2 === 0 ? 'bg-white' : 'bg-gray-50'} hover:bg-blue-50 transition-colors duration-200`}
                >
                  <TableCell className="font-bold text-gray-900 text-lg">
                    {student.rollNo}
                  </TableCell>
                  <TableCell className="text-gray-900 font-medium text-lg">
                    {student.name}
                  </TableCell>
                  <TableCell className="text-center">
                    <div className="flex justify-center">
                      <Checkbox
                        checked={presentStudents.has(student.id)}
                        onCheckedChange={(checked) => 
                          handleAttendanceChange(student.id, checked as boolean)
                        }
                        disabled={isSubmitting}
                        className="w-6 h-6 border-2 border-gray-400 data-[state=checked]:bg-green-500 data-[state=checked]:border-green-500"
                      />
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
      
      {/* Submit Button */}
      <div className="flex gap-4 justify-center">
        <Button 
          onClick={handleSubmitAttendance}
          disabled={isSubmitting || presentStudents.size === 0}
          size="lg"
          className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 px-8 py-4 text-lg font-bold"
        >
          {isSubmitting ? (
            <>🔄 Submitting...</>
          ) : (
            <>📝 Submit Attendance ({presentStudents.size} students)</>
          )}
        </Button>
        
        <Button 
          variant="outline"
          onClick={() => router.push('/dashboard/history')}
          size="lg"
          className="px-8 py-4 text-lg border-2"
        >
          📊 View History
        </Button>
      </div>
    </div>
  );
}
