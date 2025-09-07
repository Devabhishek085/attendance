'use client';

import { useState, useMemo } from 'react';
import { attendanceRecords, schoolData } from '@/lib/data';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Search, Filter, Calendar, Users, X, SortAsc, SortDesc } from 'lucide-react';

type SortField = 'name' | 'rollNo' | 'className' | 'date' | 'status';
type SortOrder = 'asc' | 'desc';

interface SearchResult {
  type: 'student' | 'attendance';
  studentId: string;
  studentName: string;
  rollNo: number;
  className: string;
  classId: string;
  date?: string;
  status?: 'present' | 'absent';
  attendanceId?: string;
}

export default function SearchFilterPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedClass, setSelectedClass] = useState<string>('all');
  const [selectedDateFrom, setSelectedDateFrom] = useState<string>('');
  const [selectedDateTo, setSelectedDateTo] = useState<string>('');
  const [attendanceStatus, setAttendanceStatus] = useState<string>('all');
  const [sortField, setSortField] = useState<SortField>('name');
  const [sortOrder, setSortOrder] = useState<SortOrder>('asc');
  const [searchType, setSearchType] = useState<'students' | 'attendance'>('students');

  // Generate search results
  const searchResults = useMemo(() => {
    const results: SearchResult[] = [];

    if (searchType === 'students') {
      // Search students
      schoolData.forEach(classData => {
        classData.students.forEach(student => {
          const matchesQuery = searchQuery === '' || 
            student.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            student.rollNo.toString().includes(searchQuery);
          
          const matchesClass = selectedClass === 'all' || classData.id === selectedClass;

          if (matchesQuery && matchesClass) {
            results.push({
              type: 'student',
              studentId: student.id,
              studentName: student.name,
              rollNo: student.rollNo,
              className: classData.name,
              classId: classData.id
            });
          }
        });
      });
    } else {
      // Search attendance records
      attendanceRecords.forEach(record => {
        const classData = schoolData.find(c => c.id === record.classId);
        if (!classData) return;

        const matchesClass = selectedClass === 'all' || record.classId === selectedClass;
        const matchesDateFrom = selectedDateFrom === '' || record.date >= selectedDateFrom;
        const matchesDateTo = selectedDateTo === '' || record.date <= selectedDateTo;

        if (matchesClass && matchesDateFrom && matchesDateTo) {
          classData.students.forEach(student => {
            const isPresent = record.presentStudentIds.includes(student.id);
            const status = isPresent ? 'present' : 'absent';
            
            const matchesQuery = searchQuery === '' || 
              student.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
              student.rollNo.toString().includes(searchQuery);
            
            const matchesStatus = attendanceStatus === 'all' || status === attendanceStatus;

            if (matchesQuery && matchesStatus) {
              results.push({
                type: 'attendance',
                studentId: student.id,
                studentName: student.name,
                rollNo: student.rollNo,
                className: classData.name,
                classId: classData.id,
                date: record.date,
                status: status,
                attendanceId: record.id
              });
            }
          });
        }
      });
    }

    // Sort results
    results.sort((a, b) => {
      let aValue: string | number, bValue: string | number;
      
      switch (sortField) {
        case 'name':
          aValue = a.studentName;
          bValue = b.studentName;
          break;
        case 'rollNo':
          aValue = a.rollNo;
          bValue = b.rollNo;
          break;
        case 'className':
          aValue = a.className;
          bValue = b.className;
          break;
        case 'date':
          aValue = a.date || '';
          bValue = b.date || '';
          break;
        case 'status':
          aValue = a.status || '';
          bValue = b.status || '';
          break;
        default:
          return 0;
      }

      if (typeof aValue === 'string' && typeof bValue === 'string') {
        const comparison = aValue.localeCompare(bValue);
        return sortOrder === 'asc' ? comparison : -comparison;
      } else {
        const comparison = (aValue as number) - (bValue as number);
        return sortOrder === 'asc' ? comparison : -comparison;
      }
    });

    return results;
  }, [searchQuery, selectedClass, selectedDateFrom, selectedDateTo, attendanceStatus, sortField, sortOrder, searchType]);

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedClass('all');
    setSelectedDateFrom('');
    setSelectedDateTo('');
    setAttendanceStatus('all');
  };

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const SortIcon = ({ field }: { field: SortField }) => {
    if (sortField !== field) return null;
    return sortOrder === 'asc' ? <SortAsc className="h-4 w-4" /> : <SortDesc className="h-4 w-4" />;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Search & Filter</h1>
        <p className="text-gray-600">Find students and attendance records quickly</p>
      </div>

      {/* Search Type Toggle */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Search Type</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-2">
            <Button
              variant={searchType === 'students' ? 'default' : 'outline'}
              onClick={() => setSearchType('students')}
              className="flex items-center gap-2"
            >
              <Users className="h-4 w-4" />
              Search Students
            </Button>
            <Button
              variant={searchType === 'attendance' ? 'default' : 'outline'}
              onClick={() => setSearchType('attendance')}
              className="flex items-center gap-2"
            >
              <Calendar className="h-4 w-4" />
              Search Attendance Records
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Search and Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="h-5 w-5" />
            Filters
          </CardTitle>
          <CardDescription>Refine your search with multiple criteria</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-4">
            {/* Search Query */}
            <div>
              <label className="text-sm font-medium mb-2 block">Search</label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <input
                  type="text"
                  placeholder="Student name or roll number..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            {/* Class Filter */}
            <div>
              <label className="text-sm font-medium mb-2 block">Class</label>
              <Select value={selectedClass} onValueChange={setSelectedClass}>
                <SelectTrigger>
                  <SelectValue placeholder="All classes" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Classes</SelectItem>
                  {schoolData.map((schoolClass) => (
                    <SelectItem key={schoolClass.id} value={schoolClass.id}>
                      {schoolClass.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Attendance Status (only for attendance search) */}
            {searchType === 'attendance' && (
              <div>
                <label className="text-sm font-medium mb-2 block">Status</label>
                <Select value={attendanceStatus} onValueChange={setAttendanceStatus}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="present">Present</SelectItem>
                    <SelectItem value="absent">Absent</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}

            {/* Date Range (only for attendance search) */}
            {searchType === 'attendance' && (
              <>
                <div>
                  <label className="text-sm font-medium mb-2 block">From Date</label>
                  <input
                    type="date"
                    value={selectedDateFrom}
                    onChange={(e) => setSelectedDateFrom(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 block">To Date</label>
                  <input
                    type="date"
                    value={selectedDateTo}
                    onChange={(e) => setSelectedDateTo(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </>
            )}
          </div>

          {/* Clear Filters */}
          <Button variant="outline" onClick={clearFilters} className="flex items-center gap-2">
            <X className="h-4 w-4" />
            Clear Filters
          </Button>
        </CardContent>
      </Card>

      {/* Results */}
      <Card>
        <CardHeader>
          <CardTitle>
            Search Results ({searchResults.length} found)
          </CardTitle>
          <CardDescription>
            {searchType === 'students' ? 'Student records' : 'Attendance records'} matching your criteria
          </CardDescription>
        </CardHeader>
        <CardContent>
          {searchResults.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <Search className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No Results Found</h3>
              <p className="text-gray-600">Try adjusting your search criteria</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead 
                    className="cursor-pointer hover:bg-gray-50 select-none"
                    onClick={() => handleSort('rollNo')}
                  >
                    <div className="flex items-center gap-2">
                      Roll No
                      <SortIcon field="rollNo" />
                    </div>
                  </TableHead>
                  <TableHead 
                    className="cursor-pointer hover:bg-gray-50 select-none"
                    onClick={() => handleSort('name')}
                  >
                    <div className="flex items-center gap-2">
                      Student Name
                      <SortIcon field="name" />
                    </div>
                  </TableHead>
                  <TableHead 
                    className="cursor-pointer hover:bg-gray-50 select-none"
                    onClick={() => handleSort('className')}
                  >
                    <div className="flex items-center gap-2">
                      Class
                      <SortIcon field="className" />
                    </div>
                  </TableHead>
                  {searchType === 'attendance' && (
                    <>
                      <TableHead 
                        className="cursor-pointer hover:bg-gray-50 select-none"
                        onClick={() => handleSort('date')}
                      >
                        <div className="flex items-center gap-2">
                          Date
                          <SortIcon field="date" />
                        </div>
                      </TableHead>
                      <TableHead 
                        className="cursor-pointer hover:bg-gray-50 select-none"
                        onClick={() => handleSort('status')}
                      >
                        <div className="flex items-center gap-2">
                          Status
                          <SortIcon field="status" />
                        </div>
                      </TableHead>
                    </>
                  )}
                </TableRow>
              </TableHeader>
              <TableBody>
                {searchResults.map((result, index) => (
                  <TableRow key={`${result.studentId}-${result.attendanceId || index}`}>
                    <TableCell className="font-medium">{result.rollNo}</TableCell>
                    <TableCell>{result.studentName}</TableCell>
                    <TableCell>{result.className}</TableCell>
                    {searchType === 'attendance' && (
                      <>
                        <TableCell>{result.date ? formatDate(result.date) : '-'}</TableCell>
                        <TableCell>
                          <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            result.status === 'present' 
                              ? 'bg-green-100 text-green-800' 
                              : 'bg-red-100 text-red-800'
                          }`}>
                            {result.status === 'present' ? 'Present' : 'Absent'}
                          </span>
                        </TableCell>
                      </>
                    )}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
