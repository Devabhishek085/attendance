export interface Student {
  id: string;
  name: string;
  rollNo: number;
}

export interface AttendanceRecord {
  id: string;
  classId: string;
  date: string; // ISO date string
  presentStudentIds: string[];
  totalStudents: number;
}

export interface SchoolClass {
  id: string;
  name: string;
  teacher: string;
  students: Student[];
}

export const schoolData: SchoolClass[] = [
  {
    id: 'c1',
    name: 'Class 5A',
    teacher: 'Mrs. Gita Sharma',
    students: [
      { id: 's01', name: 'Aarav Kumar', rollNo: 1 },
      { id: 's02', name: 'Priya Singh', rollNo: 2 },
      { id: 's03', name: 'Rohan Mehta', rollNo: 3 },
      { id: 's04', name: 'Sneha Gupta', rollNo: 4 },
      { id: 's05', name: 'Vikram Reddy', rollNo: 5 },
    ],
  },
  {
    id: 'c2',
    name: 'Class 6B',
    teacher: 'Mrs. Gita Sharma',
    students: [
      { id: 's06', name: 'Ananya Joshi', rollNo: 1 },
      { id: 's07', name: 'Karan Verma', rollNo: 2 },
      { id: 's08', name: 'Mira Desai', rollNo: 3 },
    ],
  },
];

// Mock attendance records for demonstration
export const attendanceRecords: AttendanceRecord[] = [
  {
    id: 'att001',
    classId: 'c1',
    date: '2025-09-05',
    presentStudentIds: ['s01', 's02', 's04', 's05'],
    totalStudents: 5,
  },
  {
    id: 'att002',
    classId: 'c1',
    date: '2025-09-04',
    presentStudentIds: ['s01', 's02', 's03', 's05'],
    totalStudents: 5,
  },
  {
    id: 'att003',
    classId: 'c2',
    date: '2025-09-05',
    presentStudentIds: ['s06', 's07'],
    totalStudents: 3,
  },
  {
    id: 'att004',
    classId: 'c1',
    date: '2025-09-03',
    presentStudentIds: ['s01', 's03', 's04', 's05'],
    totalStudents: 5,
  },
  {
    id: 'att005',
    classId: 'c2',
    date: '2025-09-04',
    presentStudentIds: ['s06', 's08'],
    totalStudents: 3,
  },
];

// Helper functions for attendance operations
export const getAttendanceForClass = (classId: string): AttendanceRecord[] => {
  return attendanceRecords.filter(record => record.classId === classId);
};

export const getAttendanceByDate = (date: string): AttendanceRecord[] => {
  return attendanceRecords.filter(record => record.date === date);
};

export const getStudentAttendanceHistory = (studentId: string): AttendanceRecord[] => {
  return attendanceRecords.filter(record => 
    record.presentStudentIds.includes(studentId)
  );
};

export const calculateAttendancePercentage = (presentDays: number, totalDays: number): number => {
  if (totalDays === 0) return 0;
  return Math.round((presentDays / totalDays) * 100);
};
