'use client';

import React, { useState } from 'react';
import { BatchType } from '@/lib/types';
import { Calendar, Clock, BookOpen, MapPin, User, AlertCircle } from 'lucide-react';

interface AcademicScheduleSectionProps {
  currentBatch?: BatchType;
}

interface ClassSession {
  time: string;
  code: string;
  name: string;
  instructor: string;
  room: string;
  day: 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday';
}

const SCHEDULE_DATA: Record<string, ClassSession[]> = {
  'BS - DSAI 1': [
    { day: 'Monday', time: '09:30 AM - 11:00 AM', code: 'DS201', name: 'Data Structures & Algorithms', instructor: 'Dr. S. K. Nayak', room: 'Lecture Hall 101' },
    { day: 'Monday', time: '11:30 AM - 01:00 PM', code: 'MA202', name: 'Linear Algebra for Machine Learning', instructor: 'Prof. R. Panigrahi', room: 'Lecture Hall 101' },
    { day: 'Monday', time: '02:30 PM - 04:00 PM', code: 'AI203', name: 'Foundations of Artificial Intelligence', instructor: 'Dr. M. Tripathy', room: 'AI Computing Lab 1' },
    { day: 'Tuesday', time: '09:30 AM - 11:00 AM', code: 'DS202', name: 'Database Management Systems', instructor: 'Dr. P. Joshi', room: 'Lecture Hall 101' },
    { day: 'Tuesday', time: '11:30 AM - 01:00 PM', code: 'DS201', name: 'Data Structures Lab Practice', instructor: 'Dr. S. K. Nayak', room: 'Computer Lab 2' },
    { day: 'Wednesday', time: '09:30 AM - 11:00 AM', code: 'MA202', name: 'Linear Algebra for Machine Learning', instructor: 'Prof. R. Panigrahi', room: 'Lecture Hall 101' },
    { day: 'Wednesday', time: '02:30 PM - 04:00 PM', code: 'HS102', name: 'Professional Ethics in AI', instructor: 'Dr. A. Behera', room: 'Auditorium 2' },
    { day: 'Thursday', time: '09:30 AM - 11:00 AM', code: 'AI203', name: 'Foundations of Artificial Intelligence', instructor: 'Dr. M. Tripathy', room: 'Lecture Hall 101' },
    { day: 'Thursday', time: '11:30 AM - 01:00 PM', code: 'DS202', name: 'Database Management Systems', instructor: 'Dr. P. Joshi', room: 'Lecture Hall 101' },
    { day: 'Friday', time: '09:30 AM - 11:00 AM', code: 'DS201', name: 'Data Structures & Algorithms', instructor: 'Dr. S. K. Nayak', room: 'Lecture Hall 101' },
    { day: 'Friday', time: '02:00 PM - 03:30 PM', code: 'ST204', name: 'Probability & Statistical Inference', instructor: 'Prof. N. Patel', room: 'Lecture Hall 101' },
    { day: 'Saturday', time: '10:00 AM - 12:00 PM', code: 'SEM101', name: 'Industry AI Seminar & Guest Lecture', instructor: 'Invited Expert', room: 'Main Seminar Hall' },
  ],
  'BS - DSAI 2': [
    { day: 'Monday', time: '09:30 AM - 11:00 AM', code: 'ML301', name: 'Deep Learning & Neural Networks', instructor: 'Dr. M. Tripathy', room: 'Lecture Hall 102' },
    { day: 'Monday', time: '11:30 AM - 01:00 PM', code: 'DS302', name: 'Distributed Big Data Systems', instructor: 'Dr. P. Joshi', room: 'Big Data Lab' },
    { day: 'Tuesday', time: '09:30 AM - 11:00 AM', code: 'ML301', name: 'Deep Learning Lab', instructor: 'Dr. M. Tripathy', room: 'GPU Server Lab' },
    { day: 'Wednesday', time: '09:30 AM - 11:00 AM', code: 'NLP303', name: 'Natural Language Processing', instructor: 'Dr. K. Panda', room: 'Lecture Hall 102' },
    { day: 'Thursday', time: '11:30 AM - 01:00 PM', code: 'DS302', name: 'Distributed Big Data Systems', instructor: 'Dr. P. Joshi', room: 'Lecture Hall 102' },
    { day: 'Friday', time: '10:00 AM - 11:30 AM', code: 'CV304', name: 'Computer Vision & Robotics', instructor: 'Prof. R. Panigrahi', room: 'Lecture Hall 102' },
    { day: 'Saturday', time: '10:00 AM - 12:00 PM', code: 'CAP305', name: 'Capstone AI Project Review', instructor: 'Faculty Panel', room: 'Conference Room B' },
  ],
  'BS - MPP 1': [
    { day: 'Monday', time: '09:30 AM - 11:00 AM', code: 'PP101', name: 'Introduction to Public Policy', instructor: 'Prof. S. Mohanty', room: 'Management Block 201' },
    { day: 'Monday', time: '11:30 AM - 01:00 PM', code: 'EC102', name: 'Microeconomics for Policy Makers', instructor: 'Dr. D. Senapati', room: 'Management Block 201' },
    { day: 'Tuesday', time: '09:30 AM - 11:00 AM', code: 'GOV103', name: 'Indian Constitution & Governance', instructor: 'Prof. V. Sharma', room: 'Management Block 201' },
    { day: 'Wednesday', time: '09:30 AM - 11:00 AM', code: 'PP101', name: 'Public Policy Case Studies', instructor: 'Prof. S. Mohanty', room: 'Case Study Room 3' },
    { day: 'Thursday', time: '11:30 AM - 01:00 PM', code: 'EC102', name: 'Macroeconomic Analysis', instructor: 'Dr. D. Senapati', room: 'Management Block 201' },
    { day: 'Friday', time: '09:30 AM - 11:00 AM', code: 'DA104', name: 'Data Analytics for Governance', instructor: 'Dr. P. Joshi', room: 'Policy Analytics Lab' },
    { day: 'Saturday', time: '10:00 AM - 01:00 PM', code: 'FLD105', name: 'Rural Field Immersion Seminar', instructor: 'Prof. S. Mohanty', room: 'Management Block 201' },
  ],
  'BS - MPP 2': [
    { day: 'Monday', time: '09:30 AM - 11:00 AM', code: 'EV201', name: 'Environmental Policy & Sustainable Dev', instructor: 'Prof. V. Sharma', room: 'Management Block 202' },
    { day: 'Tuesday', time: '11:30 AM - 01:00 PM', code: 'PUB202', name: 'Public Finance & Budgeting', instructor: 'Dr. D. Senapati', room: 'Management Block 202' },
    { day: 'Wednesday', time: '09:30 AM - 11:00 AM', code: 'HLT203', name: 'Health & Social Policy Analysis', instructor: 'Prof. S. Mohanty', room: 'Management Block 202' },
    { day: 'Thursday', time: '02:30 PM - 04:00 PM', code: 'URB204', name: 'Urban Governance & Smart Cities', instructor: 'Dr. A. Behera', room: 'Management Block 202' },
    { day: 'Friday', time: '10:00 AM - 11:30 AM', code: 'PUB202', name: 'Budget Simulation Workshop', instructor: 'Dr. D. Senapati', room: 'Case Study Room 4' },
    { day: 'Saturday', time: '10:00 AM - 12:00 PM', code: 'CAP205', name: 'Policy Capstone Presentation', instructor: 'Faculty Panel', room: 'Executive Hall' },
  ],
};

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'] as const;

export default function AcademicScheduleSection({ currentBatch = 'BS - DSAI 1' }: AcademicScheduleSectionProps) {
  const getToday = (): 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday' => {
    const dayIndex = new Date().getDay();
    const map: Record<number, 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday'> = {
      1: 'Monday',
      2: 'Tuesday',
      3: 'Wednesday',
      4: 'Thursday',
      5: 'Friday',
      6: 'Saturday',
    };
    return map[dayIndex] || 'Monday';
  };

  const [activeDay, setActiveDay] = useState<'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday'>(getToday());
  const [selectedBatch, setSelectedBatch] = useState<BatchType>(currentBatch);

  const classes = SCHEDULE_DATA[selectedBatch] || SCHEDULE_DATA['BS - DSAI 1'];
  const todayClasses = classes.filter((c) => c.day === activeDay);

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden mb-6">
      {/* Top Banner Header */}
      <div className="bg-gradient-to-r from-iim-navy via-slate-900 to-blue-950 text-white p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-amber-500/30">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-amber-500/20 border border-amber-400/40 flex items-center justify-center text-amber-400 shadow-sm">
            <BookOpen className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold uppercase tracking-widest text-amber-400 bg-amber-400/10 px-2 py-0.5 rounded border border-amber-400/30">
                Official Academic Timetable
              </span>
              <span className="text-xs text-blue-200 hidden sm:inline">Spring Semester 2026</span>
            </div>
            <h2 className="text-base font-bold text-white tracking-tight mt-0.5">
              Daily Class Schedule & Lecture Attendance Registry
            </h2>
          </div>
        </div>

        {/* Batch Selector */}
        <div className="flex items-center gap-2 self-start md:self-auto">
          <label className="text-xs text-slate-300 font-semibold whitespace-nowrap">
            Batch Timetable:
          </label>
          <select
            value={selectedBatch}
            onChange={(e) => setSelectedBatch(e.target.value as BatchType)}
            className="text-xs font-bold bg-slate-800 text-amber-300 border border-slate-600 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-amber-400"
          >
            <option value="BS - DSAI 1">BS - DSAI 1</option>
            <option value="BS - DSAI 2">BS - DSAI 2</option>
            <option value="BS - MPP 1">BS - MPP 1</option>
            <option value="BS - MPP 2">BS - MPP 2</option>
          </select>
        </div>
      </div>

      {/* Days Navigation Tabs */}
      <div className="flex items-center overflow-x-auto bg-slate-50 border-b border-slate-200 px-4 pt-2">
        {DAYS.map((day) => {
          const isActive = activeDay === day;
          const dayClassesCount = classes.filter((c) => c.day === day).length;
          return (
            <button
              key={day}
              type="button"
              onClick={() => setActiveDay(day)}
              className={`px-4 py-2.5 text-xs font-bold whitespace-nowrap border-b-2 transition-all flex items-center gap-2 ${
                isActive
                  ? 'border-iim-navy text-iim-navy bg-white rounded-t-lg shadow-sm'
                  : 'border-transparent text-slate-500 hover:text-slate-900'
              }`}
            >
              <span>{day}</span>
              <span
                className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                  isActive ? 'bg-blue-100 text-blue-800' : 'bg-slate-200 text-slate-600'
                }`}
              >
                {dayClassesCount}
              </span>
            </button>
          );
        })}
      </div>

      {/* Schedule Content Cards */}
      <div className="p-5 space-y-3">
        {todayClasses.length === 0 ? (
          <div className="p-8 text-center bg-slate-50 rounded-xl border border-dashed border-slate-200">
            <Calendar className="w-8 h-8 text-slate-300 mx-auto mb-2" />
            <p className="text-xs font-semibold text-slate-600">No lecture sessions scheduled for {activeDay}.</p>
            <p className="text-[11px] text-slate-400 mt-1">
              Any leave taken on this day does not require course absence declaration.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {todayClasses.map((session, idx) => (
              <div
                key={idx}
                className="bg-white border border-slate-200 rounded-xl p-3.5 hover:border-blue-300 hover:shadow-sm transition group"
              >
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="font-mono text-[11px] font-bold text-blue-800 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                    {session.code}
                  </span>
                  <div className="flex items-center gap-1 text-[11px] font-semibold text-amber-800 bg-amber-50 px-2 py-0.5 rounded">
                    <Clock className="w-3 h-3 text-amber-600" />
                    <span>{session.time}</span>
                  </div>
                </div>

                <h4 className="text-xs font-bold text-slate-900 group-hover:text-blue-950 transition line-clamp-1">
                  {session.name}
                </h4>

                <div className="mt-2.5 pt-2.5 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                  <div className="flex items-center gap-1.5 truncate">
                    <User className="w-3 h-3 text-slate-400 flex-shrink-0" />
                    <span className="truncate">{session.instructor}</span>
                  </div>
                  <div className="flex items-center gap-1 text-slate-600 font-medium">
                    <MapPin className="w-3 h-3 text-slate-400" />
                    <span>{session.room}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Academic Policy Warning */}
        <div className="p-3 bg-amber-50/80 border border-amber-200 rounded-xl text-xs text-amber-900 flex items-start gap-2.5 mt-4">
          <AlertCircle className="w-4 h-4 text-amber-700 flex-shrink-0 mt-0.5" />
          <div className="leading-relaxed text-[11px]">
            <strong>Academic Attendance Policy:</strong> A minimum of <strong>80% classroom attendance</strong> is mandatory across all courses per IIM Sambalpur regulations. Any leave that conflicts with scheduled lecture or examination sessions requires mandatory Academic Officer (AO) review and clearance.
          </div>
        </div>
      </div>
    </div>
  );
}
