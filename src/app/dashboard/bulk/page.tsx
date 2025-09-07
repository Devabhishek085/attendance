'use client';

import { useState } from 'react';
import { schoolData, attendanceRecords } from '@/lib/data';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  Users, 
  CheckCircle, 
  XCircle, 
  Download, 
  AlertTriangle,
  Copy,
  Trash2
} from 'lucide-react';

type BulkAction = 'mark_present' | 'mark_absent' | 'copy_attendance' | 'delete_records' | 'export_data';

interface StudentWithSelection {
  id: string;
  name: string;
  rollNo: number;
  classId: string;
  className: string;
  isSelected: boolean;
}

export default function BulkActionsPage() {
  const [selectedClass, setSelectedClass] = useState<string>('');
  const [selectedAction, setSelectedAction] = useState<BulkAction | ''>('');
  const [selectedDate, setSelectedDate] = useState<string>(
    new Date().toISOString().split('T')[0]
  );
  const [copyFromDate, setCopyFromDate] = useState<string>('');
  const [students, setStudents] = useState<StudentWithSelection[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [actionResult, setActionResult] = useState<string>('');

  // Load students when class is selected
  const handleClassChange = (classId: string) => {
    setSelectedClass(classId);
    setActionResult('');
    
    if (classId) {
      const classData = schoolData.find(c => c.id === classId);
      if (classData) {
        const studentsWithSelection: StudentWithSelection[] = classData.students.map(student => ({
          ...student,
          classId: classData.id,
          className: classData.name,
          isSelected: false
        }));
        setStudents(studentsWithSelection);
      }
    } else {
      setStudents([]);
    }
  };

  // Toggle individual student selection
  const toggleStudentSelection = (studentId: string) => {
    setStudents(prev => 
      prev.map(student => 
        student.id === studentId 
          ? { ...student, isSelected: !student.isSelected }
          : student
      )
    );
  };

  // Select all/none students
  const handleSelectAll = (checked: boolean) => {
    setStudents(prev => 
      prev.map(student => ({ ...student, isSelected: checked }))
    );
  };

  // Get selected students
  const selectedStudents = students.filter(s => s.isSelected);

  // Execute bulk action
  const executeBulkAction = async () => {
    if (!selectedAction || selectedStudents.length === 0) return;

    setIsProcessing(true);
    setActionResult('');

    try {
      await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate processing

      switch (selectedAction) {
        case 'mark_present':
          await markAttendance(true);
          break;
        case 'mark_absent':
          await markAttendance(false);
          break;
        case 'copy_attendance':
          await copyAttendance();
          break;
        case 'delete_records':
          await deleteRecords();
          break;
        case 'export_data':
          await exportData();
          break;
      }
    } catch (error) {
      setActionResult(`Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setIsProcessing(false);
    }
  };

  const markAttendance = async (isPresent: boolean) => {
    const selectedStudentIds = selectedStudents.map(s => s.id);
    
    // Check if attendance already exists for this date
    const existingRecord = attendanceRecords.find(
      record => record.classId === selectedClass && record.date === selectedDate
    );

    if (existingRecord) {
      setActionResult(`Warning: Attendance already exists for ${selectedDate}. In a real app, this would update the existing record.`);
    } else {
      // In a real app, this would create a new attendance record
      const newRecord = {
        id: `bulk_att_${Date.now()}`,
        classId: selectedClass,
        date: selectedDate,
        presentStudentIds: isPresent ? selectedStudentIds : [],
        totalStudents: students.length,
      };
      
      console.log('Bulk attendance record:', newRecord);
      setActionResult(
        `✅ Successfully marked ${selectedStudents.length} students as ${isPresent ? 'Present' : 'Absent'} for ${selectedDate}`
      );
    }

    // Reset selections
    setStudents(prev => prev.map(s => ({ ...s, isSelected: false })));
  };

  const copyAttendance = async () => {
    if (!copyFromDate) {
      setActionResult('Error: Please select a date to copy from');
      return;
    }

    const sourceRecord = attendanceRecords.find(
      record => record.classId === selectedClass && record.date === copyFromDate
    );

    if (!sourceRecord) {
      setActionResult(`Error: No attendance record found for ${copyFromDate}`);
      return;
    }

    const targetExists = attendanceRecords.find(
      record => record.classId === selectedClass && record.date === selectedDate
    );

    if (targetExists) {
      setActionResult(`Error: Attendance already exists for ${selectedDate}`);
      return;
    }

    // In a real app, this would create a new record
    console.log('Copying attendance from', copyFromDate, 'to', selectedDate);
    setActionResult(
      `✅ Successfully copied attendance from ${copyFromDate} to ${selectedDate}`
    );
  };

  const deleteRecords = async () => {
    const recordsToDelete = attendanceRecords.filter(
      record => record.classId === selectedClass && record.date === selectedDate
    );

    if (recordsToDelete.length === 0) {
      setActionResult(`Error: No attendance records found for ${selectedDate}`);
      return;
    }

    // In a real app, this would delete the records
    console.log('Deleting records:', recordsToDelete);
    setActionResult(
      `⚠️ Would delete ${recordsToDelete.length} attendance record(s) for ${selectedDate}. This action cannot be undone.`
    );
  };

  const exportData = async () => {
    const classData = schoolData.find(c => c.id === selectedClass);
    if (!classData) return;

    const studentRecords = attendanceRecords.filter(record => 
      record.classId === selectedClass
    );

    // Create CSV data for selected students
    const csvData = selectedStudents.map(student => {
      const attendanceData = studentRecords.map(record => 
        record.presentStudentIds.includes(student.id) ? '1' : '0'
      );
      
      return [
        student.rollNo,
        student.name,
        ...attendanceData
      ].join(',');
    });

    const headers = [
      'Roll No',
      'Student Name',
      ...studentRecords.map(record => record.date)
    ].join(',');

    const csvContent = [headers, ...csvData].join('\n');
    
    // Download CSV
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `bulk_export_${classData.name}_${selectedDate}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setActionResult(
      `✅ Successfully exported data for ${selectedStudents.length} students`
    );
  };

  const getActionIcon = (action: BulkAction) => {
    switch (action) {
      case 'mark_present': return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'mark_absent': return <XCircle className="h-4 w-4 text-red-600" />;
      case 'copy_attendance': return <Copy className="h-4 w-4 text-blue-600" />;
      case 'delete_records': return <Trash2 className="h-4 w-4 text-red-600" />;
      case 'export_data': return <Download className="h-4 w-4 text-purple-600" />;
    }
  };

  const getActionDescription = (action: BulkAction) => {
    switch (action) {
      case 'mark_present': return 'Mark selected students as present for the chosen date';
      case 'mark_absent': return 'Mark selected students as absent for the chosen date';
      case 'copy_attendance': return 'Copy attendance from one date to another';
      case 'delete_records': return 'Delete attendance records for the chosen date';
      case 'export_data': return 'Export selected student data to CSV file';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Bulk Actions</h1>
        <p className="text-gray-600">Perform actions on multiple students or records at once</p>
      </div>

      {/* Configuration */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Action Configuration</CardTitle>
          <CardDescription>Select the class and action you want to perform</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="text-sm font-medium mb-2 block">Class</label>
              <Select value={selectedClass} onValueChange={handleClassChange}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a class" />
                </SelectTrigger>
                <SelectContent>
                  {schoolData.map((schoolClass) => (
                    <SelectItem key={schoolClass.id} value={schoolClass.id}>
                      {schoolClass.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">Action</label>
              <Select value={selectedAction} onValueChange={(value) => setSelectedAction(value as BulkAction)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select an action" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="mark_present">Mark Present</SelectItem>
                  <SelectItem value="mark_absent">Mark Absent</SelectItem>
                  <SelectItem value="copy_attendance">Copy Attendance</SelectItem>
                  <SelectItem value="export_data">Export Data</SelectItem>
                  <SelectItem value="delete_records">Delete Records</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">Date</label>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {selectedAction === 'copy_attendance' && (
              <div className="md:col-span-2 lg:col-span-1">
                <label className="text-sm font-medium mb-2 block">Copy From Date</label>
                <input
                  type="date"
                  value={copyFromDate}
                  onChange={(e) => setCopyFromDate(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            )}
          </div>

          {/* Action Description */}
          {selectedAction && (
            <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-md">
              <div className="flex items-center gap-2">
                {getActionIcon(selectedAction)}
                <span className="font-medium text-blue-900">
                  {selectedAction.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                </span>
              </div>
              <p className="text-sm text-blue-700 mt-1">
                {getActionDescription(selectedAction)}
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Student Selection */}
      {selectedClass && students.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Select Students</span>
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Users className="h-4 w-4" />
                {selectedStudents.length} of {students.length} selected
              </div>
            </CardTitle>
            <CardDescription>
              Choose which students to include in the bulk action
            </CardDescription>
          </CardHeader>
          <CardContent>
            {/* Select All/None */}
            <div className="flex items-center gap-4 mb-4 p-3 bg-gray-50 rounded-md">
              <Checkbox
                checked={selectedStudents.length === students.length}
                onCheckedChange={handleSelectAll}
              />
              <label className="font-medium">
                Select All ({students.length} students)
              </label>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleSelectAll(false)}
                disabled={selectedStudents.length === 0}
              >
                Clear All
              </Button>
            </div>

            {/* Student List */}
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-12">Select</TableHead>
                  <TableHead>Roll No</TableHead>
                  <TableHead>Student Name</TableHead>
                  <TableHead>Class</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {students.map((student) => (
                  <TableRow key={student.id}>
                    <TableCell>
                      <Checkbox
                        checked={student.isSelected}
                        onCheckedChange={() => toggleStudentSelection(student.id)}
                      />
                    </TableCell>
                    <TableCell className="font-medium">{student.rollNo}</TableCell>
                    <TableCell>{student.name}</TableCell>
                    <TableCell>{student.className}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {/* Execute Action */}
      {selectedClass && selectedAction && selectedStudents.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-orange-500" />
              Execute Bulk Action
            </CardTitle>
            <CardDescription>
              Review your selection and execute the action
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-md">
                <h4 className="font-medium text-yellow-900">Action Summary:</h4>
                <ul className="text-sm text-yellow-800 mt-2 space-y-1">
                  <li>• Action: {selectedAction.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}</li>
                  <li>• Class: {schoolData.find(c => c.id === selectedClass)?.name}</li>
                  <li>• Date: {selectedDate}</li>
                  <li>• Students: {selectedStudents.length} selected</li>
                  {selectedAction === 'copy_attendance' && copyFromDate && (
                    <li>• Copy from: {copyFromDate}</li>
                  )}
                </ul>
              </div>

              <Button
                onClick={executeBulkAction}
                disabled={isProcessing}
                className="w-full"
                size="lg"
              >
                {isProcessing ? (
                  'Processing...'
                ) : (
                  <>
                    {getActionIcon(selectedAction)}
                    Execute Action
                  </>
                )}
              </Button>

              {/* Result Message */}
              {actionResult && (
                <div className={`p-3 rounded-md border ${
                  actionResult.startsWith('✅') 
                    ? 'bg-green-50 border-green-200 text-green-800'
                    : actionResult.startsWith('⚠️')
                    ? 'bg-yellow-50 border-yellow-200 text-yellow-800'
                    : 'bg-red-50 border-red-200 text-red-800'
                }`}>
                  {actionResult}
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* No Selection Message */}
      {!selectedClass && (
        <Card>
          <CardContent className="flex items-center justify-center py-12">
            <div className="text-center">
              <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">Select a Class</h3>
              <p className="text-gray-600">Choose a class to start performing bulk actions</p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
