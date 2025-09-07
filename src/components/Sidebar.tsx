import Link from 'next/link';
import { LayoutDashboard, History, Users, BarChart3, Search, Zap, GraduationCap } from 'lucide-react';

export default function Sidebar() {
  return (
    <div className="w-64 bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 min-h-screen p-6 shadow-2xl border-r border-slate-700">
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg flex items-center justify-center shadow-lg">
            <GraduationCap className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white">AttendEase</h1>
            <p className="text-xs text-slate-400">Attendance Management</p>
          </div>
        </div>
      </div>
      
      <nav className="space-y-2">
        <Link 
          href="/dashboard" 
          className="flex items-center gap-3 text-slate-300 hover:text-white hover:bg-gradient-to-r hover:from-blue-600 hover:to-blue-700 p-3 rounded-lg transition-all duration-300 hover:shadow-lg hover:scale-105 group"
        >
          <LayoutDashboard size={20} className="group-hover:scale-110 transition-transform duration-300" />
          <span className="font-medium">Dashboard</span>
        </Link>
        
        <Link 
          href="/dashboard/history" 
          className="flex items-center gap-3 text-slate-300 hover:text-white hover:bg-gradient-to-r hover:from-green-600 hover:to-green-700 p-3 rounded-lg transition-all duration-300 hover:shadow-lg hover:scale-105 group"
        >
          <History size={20} className="group-hover:scale-110 transition-transform duration-300" />
          <span className="font-medium">Attendance History</span>
        </Link>
        
        <Link 
          href="/dashboard/students" 
          className="flex items-center gap-3 text-slate-300 hover:text-white hover:bg-gradient-to-r hover:from-purple-600 hover:to-purple-700 p-3 rounded-lg transition-all duration-300 hover:shadow-lg hover:scale-105 group"
        >
          <Users size={20} className="group-hover:scale-110 transition-transform duration-300" />
          <span className="font-medium">Student Summary</span>
        </Link>
        
        <Link 
          href="/dashboard/reports" 
          className="flex items-center gap-3 text-slate-300 hover:text-white hover:bg-gradient-to-r hover:from-orange-600 hover:to-orange-700 p-3 rounded-lg transition-all duration-300 hover:shadow-lg hover:scale-105 group"
        >
          <BarChart3 size={20} className="group-hover:scale-110 transition-transform duration-300" />
          <span className="font-medium">Reports</span>
        </Link>
        
        <Link 
          href="/dashboard/search" 
          className="flex items-center gap-3 text-slate-300 hover:text-white hover:bg-gradient-to-r hover:from-teal-600 hover:to-teal-700 p-3 rounded-lg transition-all duration-300 hover:shadow-lg hover:scale-105 group"
        >
          <Search size={20} className="group-hover:scale-110 transition-transform duration-300" />
          <span className="font-medium">Search & Filter</span>
        </Link>
        
        <Link 
          href="/dashboard/bulk" 
          className="flex items-center gap-3 text-slate-300 hover:text-white hover:bg-gradient-to-r hover:from-red-600 hover:to-red-700 p-3 rounded-lg transition-all duration-300 hover:shadow-lg hover:scale-105 group"
        >
          <Zap size={20} className="group-hover:scale-110 transition-transform duration-300" />
          <span className="font-medium">Bulk Actions</span>
        </Link>
      </nav>
    </div>
  );
}
