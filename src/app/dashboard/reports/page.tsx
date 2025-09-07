'use client';

import { useState } from 'react';
import { attendanceRecords, schoolData, calculateAttendancePercentage } from '@/lib/data';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { FileText, Download, Calendar, Users, TrendingUp, BarChart3, Printer } from 'lucide-react';

interface ReportData {
  studentId: string;
  studentName: string;
  rollNo: number;
  totalDays: number;
  presentDays: number;
  absentDays: number;
  attendancePercentage: number;
}

export default function ReportsPage() {
  const [selectedClass, setSelectedClass] = useState<string>('');
  const [selectedPeriod, setSelectedPeriod] = useState<string>('all');
  const [reportType, setReportType] = useState<string>('detailed');

  // Generate report data
  const generateReportData = (): ReportData[] => {
    if (!selectedClass) return [];

    const classData = schoolData.find(c => c.id === selectedClass);
    if (!classData) return [];

    // Filter records by date period
    const filteredRecords = attendanceRecords.filter(record => {
      if (record.classId !== selectedClass) return false;
      
      if (selectedPeriod === 'all') return true;
      
      const recordDate = new Date(record.date);
      const now = new Date();
      
      switch (selectedPeriod) {
        case 'week':
          const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
          return recordDate >= weekAgo;
        case 'month':
          const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
          return recordDate >= monthAgo;
        case 'semester':
          const semesterAgo = new Date(now.getTime() - 120 * 24 * 60 * 60 * 1000);
          return recordDate >= semesterAgo;
        default:
          return true;
      }
    });

    return classData.students.map(student => {
      const studentRecords = filteredRecords.filter(record => 
        record.presentStudentIds.includes(student.id)
      );
      
      const totalDays = filteredRecords.length;
      const presentDays = studentRecords.length;
      const absentDays = totalDays - presentDays;
      const attendancePercentage = calculateAttendancePercentage(presentDays, totalDays);

      return {
        studentId: student.id,
        studentName: student.name,
        rollNo: student.rollNo,
        totalDays,
        presentDays,
        absentDays,
        attendancePercentage
      };
    });
  };

  const reportData = generateReportData();
  const classData = schoolData.find(c => c.id === selectedClass);

  // Calculate class statistics
  const classStats = reportData.length > 0 ? {
    totalStudents: reportData.length,
    averageAttendance: Math.round(
      reportData.reduce((sum, student) => sum + student.attendancePercentage, 0) / reportData.length
    ),
    highPerformers: reportData.filter(s => s.attendancePercentage >= 90).length,
    lowPerformers: reportData.filter(s => s.attendancePercentage < 75).length,
    totalDays: reportData[0]?.totalDays || 0
  } : null;

  // Export functions
  const exportToCSV = () => {
    if (reportData.length === 0) return;

    const headers = ['Roll No', 'Student Name', 'Total Days', 'Present Days', 'Absent Days', 'Attendance %'];
    const csvContent = [
      headers.join(','),
      ...reportData.map(student => [
        student.rollNo,
        `"${student.studentName}"`,
        student.totalDays,
        student.presentDays,
        student.absentDays,
        student.attendancePercentage
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `attendance_report_${classData?.name}_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const printReport = () => {
    window.print();
  };

  const getPeriodLabel = () => {
    switch (selectedPeriod) {
      case 'week': return 'Last 7 Days';
      case 'month': return 'Last 30 Days';
      case 'semester': return 'Last 4 Months';
      default: return 'All Time';
    }
  };

  const getAttendanceColor = (percentage: number) => {
    if (percentage >= 90) return 'text-green-600';
    if (percentage >= 75) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getPerformanceStatus = (percentage: number) => {
    if (percentage >= 90) return 'Excellent';
    if (percentage >= 75) return 'Good';
    if (percentage >= 60) return 'Average';
    return 'Poor';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Attendance Reports</h1>
        <p className="text-gray-600">Generate detailed attendance reports and analytics</p>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Report Configuration</CardTitle>
          <CardDescription>Select the class and time period for your report</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="text-sm font-medium mb-2 block">Class</label>
              <Select value={selectedClass} onValueChange={setSelectedClass}>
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
              <label className="text-sm font-medium mb-2 block">Time Period</label>
              <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Time</SelectItem>
                  <SelectItem value="week">Last 7 Days</SelectItem>
                  <SelectItem value="month">Last 30 Days</SelectItem>
                  <SelectItem value="semester">Last 4 Months</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">Report Type</label>
              <Select value={reportType} onValueChange={setReportType}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="detailed">Detailed Report</SelectItem>
                  <SelectItem value="summary">Summary Only</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Actions */}
      {selectedClass && reportData.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Export Options</CardTitle>
            <CardDescription>Download or print your attendance report</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex gap-2">
              <Button onClick={exportToCSV} variant="outline" className="flex items-center gap-2">
                <Download className="h-4 w-4" />
                Export CSV
              </Button>
              <Button onClick={printReport} variant="outline" className="flex items-center gap-2">
                <Printer className="h-4 w-4" />
                Print Report
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Class Statistics */}
      {classStats && (
        <>
          <div className="print:block">
            <div className="text-center mb-6 print:mb-4">
              <h2 className="text-2xl font-bold">{classData?.name} Attendance Report</h2>
              <p className="text-gray-600">Period: {getPeriodLabel()}</p>
              <p className="text-gray-600">Generated on: {new Date().toLocaleDateString()}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Students</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{classStats.totalStudents}</div>
                <p className="text-xs text-muted-foreground">
                  In {classData?.name}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Average Attendance</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className={`text-2xl font-bold ${getAttendanceColor(classStats.averageAttendance)}`}>
                  {classStats.averageAttendance}%
                </div>
                <p className="text-xs text-muted-foreground">
                  Class average
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">High Performers</CardTitle>
                <BarChart3 className="h-4 w-4 text-green-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">{classStats.highPerformers}</div>
                <p className="text-xs text-muted-foreground">
                  90%+ attendance
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">At Risk</CardTitle>
                <Calendar className="h-4 w-4 text-red-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-red-600">{classStats.lowPerformers}</div>
                <p className="text-xs text-muted-foreground">
                  Below 75% attendance
                </p>
              </CardContent>
            </Card>
          </div>
        </>
      )}

      {/* Detailed Report Table */}
      {selectedClass && reportData.length > 0 && reportType === 'detailed' && (
        <Card>
          <CardHeader>
            <CardTitle>Detailed Attendance Report</CardTitle>
            <CardDescription>
              Individual student attendance for {classData?.name} - {getPeriodLabel()}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Roll No</TableHead>
                  <TableHead>Student Name</TableHead>
                  <TableHead className="text-center">Total Days</TableHead>
                  <TableHead className="text-center">Present</TableHead>
                  <TableHead className="text-center">Absent</TableHead>
                  <TableHead className="text-center">Percentage</TableHead>
                  <TableHead className="text-center">Performance</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {reportData
                  .sort((a, b) => a.rollNo - b.rollNo)
                  .map((student) => (
                  <TableRow key={student.studentId}>
                    <TableCell className="font-medium">{student.rollNo}</TableCell>
                    <TableCell>{student.studentName}</TableCell>
                    <TableCell className="text-center">{student.totalDays}</TableCell>
                    <TableCell className="text-center text-green-600">{student.presentDays}</TableCell>
                    <TableCell className="text-center text-red-600">{student.absentDays}</TableCell>
                    <TableCell className={`text-center font-bold ${getAttendanceColor(student.attendancePercentage)}`}>
                      {student.attendancePercentage}%
                    </TableCell>
                    <TableCell className="text-center">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        student.attendancePercentage >= 90 ? 'bg-green-100 text-green-800' :
                        student.attendancePercentage >= 75 ? 'bg-yellow-100 text-yellow-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                        {getPerformanceStatus(student.attendancePercentage)}
                      </span>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {/* No Data Message */}
      {selectedClass && reportData.length === 0 && (
        <Card>
          <CardContent className="flex items-center justify-center py-12">
            <div className="text-center">
              <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No Data Available</h3>
              <p className="text-gray-600">No attendance records found for the selected period</p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* No Class Selected */}
      {!selectedClass && (
        <Card>
          <CardContent className="flex items-center justify-center py-12">
            <div className="text-center">
              <BarChart3 className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">Select a Class</h3>
              <p className="text-gray-600">Choose a class to generate attendance reports</p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
