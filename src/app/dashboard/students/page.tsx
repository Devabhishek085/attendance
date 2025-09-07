'use client';

import { useState } from 'react';
import { schoolData, attendanceRecords, calculateAttendancePercentage, AttendanceRecord } from '@/lib/data';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { User, Calendar, TrendingUp, Award } from 'lucide-react';

export default function StudentSummaryPage() {
  const [selectedStudent, setSelectedStudent] = useState<string>('');

  // Get all students from all classes
  const allStudents = schoolData.flatMap(cls => 
    cls.students.map(student => ({
      ...student,
      className: cls.name,
      classId: cls.id
    }))
  );

  // Get selected student details
  const student = allStudents.find(s => s.id === selectedStudent);

  // Get attendance records for the selected student
  const studentAttendanceRecords = attendanceRecords.filter(record =>
    record.presentStudentIds.includes(selectedStudent)
  );

  // Get all possible attendance days for this student's class
  const allClassRecords = student 
    ? attendanceRecords.filter(record => record.classId === student.classId)
    : [];

  // Calculate statistics
  const totalDays = allClassRecords.length;
  const presentDays = studentAttendanceRecords.length;
  const absentDays = totalDays - presentDays;
  const attendancePercentage = calculateAttendancePercentage(presentDays, totalDays);

  // Sort records by date (newest first)
  const sortedRecords = [...allClassRecords].sort((a, b) => 
    new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      weekday: 'short', 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    });
  };

  const getAttendanceStatus = (record: AttendanceRecord) => {
    const isPresent = record.presentStudentIds.includes(selectedStudent);
    return isPresent ? 'Present' : 'Absent';
  };

  const getStatusColor = (record: AttendanceRecord) => {
    const isPresent = record.presentStudentIds.includes(selectedStudent);
    return isPresent 
      ? 'bg-green-100 text-green-800' 
      : 'bg-red-100 text-red-800';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Student Attendance Summary</h1>
        <p className="text-gray-600">View detailed attendance records for individual students</p>
      </div>

      {/* Student Selection */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Select Student</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="w-64">
            <Select value={selectedStudent} onValueChange={setSelectedStudent}>
              <SelectTrigger>
                <SelectValue placeholder="Choose a student" />
              </SelectTrigger>
              <SelectContent>
                {allStudents.map((student) => (
                  <SelectItem key={student.id} value={student.id}>
                    {student.name} - {student.className}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Student Details and Stats */}
      {student && (
        <>
          {/* Student Info Card */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5" />
                Student Information
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <p className="text-sm text-gray-600">Name</p>
                  <p className="font-semibold">{student.name}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Roll Number</p>
                  <p className="font-semibold">{student.rollNo}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Class</p>
                  <p className="font-semibold">{student.className}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Statistics Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Days</CardTitle>
                <Calendar className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{totalDays}</div>
                <p className="text-xs text-muted-foreground">
                  School days recorded
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Present Days</CardTitle>
                <Award className="h-4 w-4 text-green-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">{presentDays}</div>
                <p className="text-xs text-muted-foreground">
                  Days attended
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Absent Days</CardTitle>
                <User className="h-4 w-4 text-red-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-red-600">{absentDays}</div>
                <p className="text-xs text-muted-foreground">
                  Days missed
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Attendance Rate</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className={`text-2xl font-bold ${
                  attendancePercentage >= 75 ? 'text-green-600' : 'text-red-600'
                }`}>
                  {attendancePercentage}%
                </div>
                <p className="text-xs text-muted-foreground">
                  Overall performance
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Attendance History Table */}
          <Card>
            <CardHeader>
              <CardTitle>Attendance History</CardTitle>
              <CardDescription>
                Complete attendance record for {student.name}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {sortedRecords.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  No attendance records found for this student.
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Class Total Present</TableHead>
                      <TableHead>Class Total Students</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {sortedRecords.map((record) => (
                      <TableRow key={record.id}>
                        <TableCell className="font-medium">
                          {formatDate(record.date)}
                        </TableCell>
                        <TableCell>
                          <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${getStatusColor(record)}`}>
                            {getAttendanceStatus(record)}
                          </span>
                        </TableCell>
                        <TableCell>{record.presentStudentIds.length}</TableCell>
                        <TableCell>{record.totalStudents}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </>
      )}

      {/* No Student Selected */}
      {!selectedStudent && (
        <Card>
          <CardContent className="flex items-center justify-center py-12">
            <div className="text-center">
              <User className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">Select a Student</h3>
              <p className="text-gray-600">Choose a student from the dropdown to view their attendance summary</p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
