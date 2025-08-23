import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Calendar, Clock, ArrowLeft, ArrowRight } from 'lucide-react';
import moment from 'moment';

interface PeriodNavigationProps {
  currentDate: string;
  period: string;
  onNavigate: (date: string) => void;
}

export function PeriodNavigation({ currentDate, period, onNavigate }: PeriodNavigationProps) {
  const currentDateObj = moment(currentDate).toDate();
  const [isQuickSelectOpen, setIsQuickSelectOpen] = useState(false);
  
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

  const getPeriodIcon = () => {
    switch (period) {
      case 'daily':
        return <Calendar className="w-4 h-4" />;
      case 'weekly':
        return <Calendar className="w-4 h-4" />;
      case 'monthly':
        return <Calendar className="w-4 h-4" />;
      case 'yearly':
        return <Calendar className="w-4 h-4" />;
      default:
        return <Calendar className="w-4 h-4" />;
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
    setIsQuickSelectOpen(false);
  };

  const goToThisMonth = () => {
    const today = new Date();
    const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);
    onNavigate(firstDay.toISOString().split('T')[0]);
    setIsQuickSelectOpen(false);
  };

  const goToThisYear = () => {
    const today = new Date();
    const firstDay = new Date(today.getFullYear(), 0, 1);
    onNavigate(firstDay.toISOString().split('T')[0]);
    setIsQuickSelectOpen(false);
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
    <div className="bg-white rounded-lg shadow-md border border-gray-200 overflow-hidden">
      {/* Header with Period Info */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 px-4 py-3 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-blue-600" />
            <h3 className="text-lg font-semibold text-gray-900">Period Navigation</h3>
          </div>
          <button
            onClick={() => setIsQuickSelectOpen(!isQuickSelectOpen)}
            className="text-sm text-blue-600 hover:text-blue-700 hover:bg-blue-100 px-3 py-1.5 rounded transition-colors"
          >
            {isQuickSelectOpen ? 'Hide' : 'Quick Select'}
          </button>
        </div>
      </div>

      {/* Current Period Display */}
      <div className="p-4">
        <div className="flex items-center justify-center gap-3 sm:gap-4 mb-4">
          <button
            onClick={navigatePrevious}
            className="p-3 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-full transition-colors active:bg-gray-200"
            title="Previous period"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          
          <div className="text-center flex-1">
            <div className="flex items-center justify-center gap-2 mb-1">
              {getPeriodIcon()}
              <span className="text-xs text-gray-500 uppercase tracking-wide">
                {period} view
              </span>
            </div>
            <h4 className="text-lg sm:text-xl font-bold text-gray-900 break-words">
              {getPeriodLabel()}
            </h4>
          </div>
          
          <button
            onClick={navigateNext}
            className="p-3 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-full transition-colors active:bg-gray-200"
            title="Next period"
          >
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>

        {/* Quick Select Panel */}
        {isQuickSelectOpen && (
          <div className="border-t border-gray-200 pt-4 mt-4">
            <h5 className="text-sm font-medium text-gray-700 mb-3 text-center">Jump to:</h5>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <button
                onClick={goToToday}
                className={`px-4 py-3 text-sm rounded-lg transition-colors font-medium ${
                  isToday() 
                    ? 'bg-green-100 text-green-700 border-2 border-green-300' 
                    : 'bg-blue-100 text-blue-700 hover:bg-blue-200 active:bg-blue-300'
                }`}
              >
                {isToday() ? '✓ Current Period' : 'Current Period'}
              </button>
              <button
                onClick={goToThisMonth}
                className="px-4 py-3 text-sm bg-gray-100 text-gray-700 hover:bg-gray-200 active:bg-gray-300 rounded-lg transition-colors font-medium"
              >
                This Month
              </button>
              <button
                onClick={goToThisYear}
                className="px-4 py-3 text-sm bg-gray-100 text-gray-700 hover:bg-gray-200 active:bg-gray-300 rounded-lg transition-colors font-medium"
              >
                This Year
              </button>
            </div>
          </div>
        )}

        {/* Navigation Hints */}
        <div className="text-center mt-4">
          <p className="text-xs text-gray-500 px-2">
            Use the arrows to navigate between periods, or use Quick Select to jump to specific dates
          </p>
        </div>
      </div>
    </div>
  );
} 