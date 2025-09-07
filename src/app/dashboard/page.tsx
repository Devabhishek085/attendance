import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { schoolData, attendanceRecords, calculateAttendancePercentage } from '@/lib/data';
import { Users, Calendar, TrendingUp, BookOpen } from 'lucide-react';

export default function Dashboard() {
  // Calculate today's stats
  const today = new Date().toISOString().split('T')[0];
  const todayRecords = attendanceRecords.filter(record => record.date === today);
  const totalStudents = schoolData.reduce((sum, cls) => sum + cls.students.length, 0);
  
  return (
    <div className="space-y-8">
      {/* Header with Welcome Message */}
      <div className="text-center">
        <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-2">
          Welcome Back, Mrs. Gita Sharma! 👋
        </h1>
        <p className="text-gray-700 text-lg font-medium">
          Ready to take attendance for your classes today?
        </p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white border-0">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 bg-transparent">
            <CardTitle className="text-sm font-medium text-blue-100">Total Classes</CardTitle>
            <BookOpen className="h-4 w-4 text-blue-200" />
          </CardHeader>
          <CardContent className="bg-transparent">
            <div className="text-2xl font-bold text-white">{schoolData.length}</div>
            <p className="text-xs text-blue-200">
              Active classes
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-500 to-green-600 text-white border-0">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 bg-transparent">
            <CardTitle className="text-sm font-medium text-green-100">Total Students</CardTitle>
            <Users className="h-4 w-4 text-green-200" />
          </CardHeader>
          <CardContent className="bg-transparent">
            <div className="text-2xl font-bold text-white">{totalStudents}</div>
            <p className="text-xs text-green-200">
              Across all classes
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-500 to-purple-600 text-white border-0">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 bg-transparent">
            <CardTitle className="text-sm font-medium text-purple-100">Today&apos;s Records</CardTitle>
            <Calendar className="h-4 w-4 text-purple-200" />
          </CardHeader>
          <CardContent className="bg-transparent">
            <div className="text-2xl font-bold text-white">{todayRecords.length}</div>
            <p className="text-xs text-purple-200">
              Attendance taken
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-orange-500 to-orange-600 text-white border-0">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 bg-transparent">
            <CardTitle className="text-sm font-medium text-orange-100">Avg Attendance</CardTitle>
            <TrendingUp className="h-4 w-4 text-orange-200" />
          </CardHeader>
          <CardContent className="bg-transparent">
            <div className="text-2xl font-bold text-white">
              {attendanceRecords.length > 0 
                ? Math.round(attendanceRecords.reduce((sum, record) => 
                    sum + calculateAttendancePercentage(record.presentStudentIds.length, record.totalStudents), 0
                  ) / attendanceRecords.length)
                : 0}%
            </div>
            <p className="text-xs text-orange-200">
              All time average
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Classes Grid */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-3">
          <BookOpen className="w-7 h-7 text-blue-600" />
          Your Classes
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {schoolData.map((schoolClass, index) => {
            const classRecords = attendanceRecords.filter(record => record.classId === schoolClass.id);
            const averageAttendance = classRecords.length > 0 
              ? Math.round(classRecords.reduce((sum, record) => 
                  sum + calculateAttendancePercentage(record.presentStudentIds.length, record.totalStudents), 0
                ) / classRecords.length)
              : 0;

            const gradients = [
              'from-blue-400 to-blue-600',
              'from-green-400 to-green-600',
              'from-purple-400 to-purple-600',
              'from-pink-400 to-pink-600',
              'from-indigo-400 to-indigo-600',
              'from-teal-400 to-teal-600',
            ];

            return (
              <Link key={schoolClass.id} href={`/dashboard/class/${schoolClass.id}`}>
                <Card className="hover:shadow-2xl transition-all duration-300 hover:scale-105 cursor-pointer group border-0 overflow-hidden">
                  <div className={`h-2 bg-gradient-to-r ${gradients[index % gradients.length]}`} />
                  <CardHeader className="bg-gradient-to-br from-gray-50 to-gray-100 group-hover:from-gray-100 group-hover:to-gray-200 transition-all duration-300">
                    <CardTitle className="text-gray-900 group-hover:text-blue-600 transition-colors duration-300 flex items-center justify-between">
                      {schoolClass.name}
                      <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                        <Users className="w-4 h-4 text-white" />
                      </div>
                    </CardTitle>
                    <CardDescription className="text-gray-700">
                      {schoolClass.teacher}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="bg-gradient-to-br from-gray-50 to-white">
                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-sm font-medium text-gray-800">Students</span>
                        <span className="text-lg font-bold text-gray-900">{schoolClass.students.length}</span>
                      </div>
                      
                      <div className="flex justify-between items-center">
                        <span className="text-sm font-medium text-gray-800">Avg Attendance</span>
                        <span className={`text-lg font-bold ${
                          averageAttendance >= 90 ? 'text-green-600' :
                          averageAttendance >= 75 ? 'text-yellow-600' :
                          'text-red-600'
                        }`}>
                          {averageAttendance}%
                        </span>
                      </div>

                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className={`h-2 rounded-full bg-gradient-to-r ${
                            averageAttendance >= 90 ? 'from-green-400 to-green-600' :
                            averageAttendance >= 75 ? 'from-yellow-400 to-yellow-600' :
                            'from-red-400 to-red-600'
                          }`}
                          style={{ width: `${averageAttendance}%` }}
                        />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Quick Actions */}
      <Card className="bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 text-white border-0">
        <CardHeader className="bg-transparent">
          <CardTitle className="text-white text-xl font-bold">Quick Actions</CardTitle>
          <CardDescription className="text-white/90 font-medium">
            Jump to frequently used features
          </CardDescription>
        </CardHeader>
        <CardContent className="bg-transparent">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Link href="/dashboard/history" className="block">
              <div className="bg-black/20 backdrop-blur-sm p-4 rounded-lg hover:bg-black/30 transition-all duration-300 hover:scale-105 border border-white/20">
                <Calendar className="w-8 h-8 mb-2 text-white" />
                <h3 className="font-semibold text-white">View History</h3>
                <p className="text-sm text-white/90">Check past attendance records</p>
              </div>
            </Link>
            
            <Link href="/dashboard/reports" className="block">
              <div className="bg-black/20 backdrop-blur-sm p-4 rounded-lg hover:bg-black/30 transition-all duration-300 hover:scale-105 border border-white/20">
                <TrendingUp className="w-8 h-8 mb-2 text-white" />
                <h3 className="font-semibold text-white">Generate Reports</h3>
                <p className="text-sm text-white/90">Create detailed analytics</p>
              </div>
            </Link>
            
            <Link href="/dashboard/bulk" className="block">
              <div className="bg-black/20 backdrop-blur-sm p-4 rounded-lg hover:bg-black/30 transition-all duration-300 hover:scale-105 border border-white/20">
                <Users className="w-8 h-8 mb-2 text-white" />
                <h3 className="font-semibold text-white">Bulk Actions</h3>
                <p className="text-sm text-white/90">Manage multiple students</p>
              </div>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
