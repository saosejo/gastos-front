import React from 'react';
import { ChevronLeft, ChevronRight, Calendar } from 'lucide-react';
import moment from 'moment';

interface PeriodNavigationProps {
  currentDate: string;
  period: string;
  onNavigate: (date: string) => void;
}

export function PeriodNavigation({ currentDate, period, onNavigate }: PeriodNavigationProps) {
  const currentDateObj = moment(currentDate).toDate();
  
  const formatDate = (date: Date, format: string) => {
    const options: Intl.DateTimeFormatOptions = {};
    
    switch (format) {
      case 'MMMM D, YYYY':
        return date.toLocaleDateString('en-US', { 
          year: 'numeric', 
          month: 'long', 
          day: 'numeric' 
        });
      case 'MMM D':
        return date.toLocaleDateString('en-US', { 
          month: 'short', 
          day: 'numeric' 
        });
      case 'MMMM YYYY':
        return date.toLocaleDateString('en-US', { 
          year: 'numeric', 
          month: 'long' 
        });
      case 'YYYY':
        return date.toLocaleDateString('en-US', { 
          year: 'numeric' 
        });
      default:
        return date.toLocaleDateString('en-US', { 
          year: 'numeric', 
          month: 'long', 
          day: 'numeric' 
        });
    }
  };

  const getPeriodLabel = () => {
    switch (period) {
      case 'daily':
        return formatDate(currentDateObj, 'MMMM D, YYYY');
      case 'weekly':
        const weekStart = new Date(currentDateObj);
        weekStart.setDate(currentDateObj.getDate() - currentDateObj.getDay());
        const weekEnd = new Date(weekStart);
        weekEnd.setDate(weekStart.getDate() + 6);
        return `${formatDate(weekStart, 'MMM D')} - ${formatDate(weekEnd, 'MMM D, YYYY')}`;
      case 'monthly':
        return formatDate(currentDateObj, 'MMMM YYYY');
      case 'yearly':
        return formatDate(currentDateObj, 'YYYY');
      default:
        return formatDate(currentDateObj, 'MMMM D, YYYY');
    }
  };

  const getFirstDayOfPeriod = (date: Date, period: string) => {
    switch (period) {
      case 'monthly':
        return new Date(date.getFullYear(), date.getMonth(), 1);
      case 'weekly':
        // Sunday as first day of week
        const d = new Date(date.getTime());
        const diff = d.getDate() - d.getDay();
        return new Date(d.getFullYear(), d.getMonth(), diff);
      case 'yearly':
        return new Date(date.getFullYear(), 0, 1);
      case 'daily':
      default:
        return new Date(date.getTime());
    }
  };

  const navigatePrevious = () => {
    const newDate = new Date(currentDateObj);
    switch (period) {
      case 'daily':
        newDate.setDate(currentDateObj.getDate() - 1);
        break;
      case 'weekly':
        newDate.setDate(currentDateObj.getDate() - 7);
        break;
      case 'monthly':
        newDate.setMonth(currentDateObj.getMonth() - 1);
        break;
      case 'yearly':
        newDate.setFullYear(currentDateObj.getFullYear() - 1);
        break;
      default:
        newDate.setDate(currentDateObj.getDate() - 1);
    }
    const firstDay = getFirstDayOfPeriod(newDate, period);
    onNavigate(firstDay.toISOString().split('T')[0]);
  };

  const navigateNext = () => {
    const newDate = new Date(currentDateObj);
    switch (period) {
      case 'daily':
        newDate.setDate(currentDateObj.getDate() + 1);
        break;
      case 'weekly':
        newDate.setDate(currentDateObj.getDate() + 7);
        break;
      case 'monthly':
        newDate.setMonth(currentDateObj.getMonth() + 1);
        break;
      case 'yearly':
        newDate.setFullYear(currentDateObj.getFullYear() + 1);
        break;
      default:
        newDate.setDate(currentDateObj.getDate() + 1);
    }
    const firstDay = getFirstDayOfPeriod(newDate, period);
    onNavigate(firstDay.toISOString().split('T')[0]);
  };

  const goToToday = () => {
    const today = new Date();
    const firstDay = getFirstDayOfPeriod(today, period);
    onNavigate(firstDay.toISOString().split('T')[0]);
  };

  const isToday = () => {
    const today = new Date();
    switch (period) {
      case 'daily':
        return currentDateObj.toDateString() === today.toDateString();
      case 'weekly':
        const currentWeekStart = new Date(currentDateObj);
        currentWeekStart.setDate(currentDateObj.getDate() - currentDateObj.getDay());
        const todayWeekStart = new Date(today);
        todayWeekStart.setDate(today.getDate() - today.getDay());
        return currentWeekStart.toDateString() === todayWeekStart.toDateString();
      case 'monthly':
        return currentDateObj.getMonth() === today.getMonth() && 
               currentDateObj.getFullYear() === today.getFullYear();
      case 'yearly':
        return currentDateObj.getFullYear() === today.getFullYear();
      default:
        return currentDateObj.toDateString() === today.toDateString();
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-sm p-4 mb-4">
      <div className="flex items-center justify-between">
        <button
          onClick={navigatePrevious}
          className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-full transition-colors"
          title="Previous period"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        
        <div className="flex items-center gap-3">
          <Calendar className="w-5 h-5 text-gray-500" />
          <h3 className="text-lg font-semibold text-gray-900">
            {getPeriodLabel()}
          </h3>
          {!isToday() && (
            <button
              onClick={goToToday}
              className="px-3 py-1 text-sm bg-blue-100 text-blue-700 rounded-md hover:bg-blue-200 transition-colors"
            >
              Today
            </button>
          )}
        </div>
        
        <button
          onClick={navigateNext}
          className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-full transition-colors"
          title="Next period"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
} 