// components/StudyCalendar.tsx
'use client';

import { useState, useEffect } from 'react';
import { Calendar, momentLocalizer, Event } from 'react-big-calendar';
import moment from 'moment';
import 'react-big-calendar/lib/css/react-big-calendar.css';

const localizer = momentLocalizer(moment);

interface StudyPlan {
  id: string;
  title: string;
  color: string;
  items: StudyPlanItem[];
}

interface StudyPlanItem {
  id: string;
  topic: {
    id: string;
    title: string;
    explanation?: string;
  };
  date: Date;
  duration: number;
  completed: boolean;
  notes?: string;
}

interface StudyCalendarProps {
  studyPlans: StudyPlan[];
  onEventClick?: (item: StudyPlanItem) => void;
  onEventComplete?: (itemId: string) => void;
}

export default function StudyCalendar({ 
  studyPlans, 
  onEventClick, 
  onEventComplete 
}: StudyCalendarProps) {
  const [events, setEvents] = useState<Event[]>([]);
  const [currentDate, setCurrentDate] = useState(new Date());

  useEffect(() => {
    const calendarEvents: Event[] = [];
    
    studyPlans.forEach(plan => {
      plan.items.forEach(item => {
        const start = new Date(item.date);
        const end = new Date(start.getTime() + item.duration * 60000); // Convert minutes to ms
        
        calendarEvents.push({
          title: `${plan.title}: ${item.topic.title}`,
          start,
          end,
          resource: {
            ...item,
            planTitle: plan.title,
            color: plan.color,
          },
        });
      });
    });
    
    setEvents(calendarEvents);
  }, [studyPlans]);

  const eventStyleGetter = (event: any) => {
    const backgroundColor = event.resource.color;
    const style = {
      backgroundColor,
      borderRadius: '4px',
      opacity: event.resource.completed ? 0.6 : 1,
      color: 'white',
      border: '0px',
      display: 'block',
      fontSize: '0.85rem',
      padding: '2px 8px',
    };
    
    return { style };
  };

  const handleSelectEvent = (event: any) => {
    if (onEventClick) {
      onEventClick(event.resource);
    }
  };

  const DayCell = ({ children, value }: any) => {
    const dayEvents = events.filter(event => 
      moment(event.start).isSame(value, 'day')
    );
    
    return (
      <div className="relative h-full">
        {children}
        {dayEvents.length > 0 && (
          <div className="absolute bottom-1 left-1/2 transform -translate-x-1/2 flex gap-1">
            {dayEvents.map((event, index) => (
              <div
                key={index}
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: event.resource.color }}
              />
            ))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="h-[800px] bg-black rounded-2xl p-6 border border-gray-800">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-white">Study Calendar</h2>
          <p className="text-gray-400">Your 30-day learning journey</p>
        </div>
        <div className="flex items-center space-x-4">
          <button className="px-4 py-2 bg-gray-800 text-white rounded-lg hover:bg-gray-700 transition-colors">
            Today
          </button>
          <div className="flex items-center space-x-2">
            <button className="p-2 hover:bg-gray-800 rounded-lg">
              ◀
            </button>
            <span className="text-white font-medium">
              {moment(currentDate).format('MMMM YYYY')}
            </span>
            <button className="p-2 hover:bg-gray-800 rounded-lg">
              ▶
            </button>
          </div>
        </div>
      </div>

      <Calendar
        localizer={localizer}
        events={events}
        startAccessor="start"
        endAccessor="end"
        style={{ height: '100%' }}
        eventPropGetter={eventStyleGetter}
        onSelectEvent={handleSelectEvent}
        onNavigate={setCurrentDate}
        date={currentDate}
        components={{
          toolbar: () => null, // Hide default toolbar
          month: {
            dateHeader: ({ date, label }: any) => (
              <div className="text-right pr-2 pt-1">
                <span className={`inline-flex items-center justify-center w-8 h-8 rounded-full ${
                  moment(date).isSame(new Date(), 'day') 
                    ? 'bg-red-500 text-white' 
                    : 'text-gray-300'
                }`}>
                  {label}
                </span>
              </div>
            ),
          },
        //   dayCellWrapper: DayCell,
        }}
        views={['month', 'week', 'day']}
        defaultView="month"
        className="tesla-calendar"
      />
      
      {/* Legend */}
      <div className="mt-6 flex flex-wrap gap-4">
        {studyPlans.map(plan => (
          <div key={plan.id} className="flex items-center">
            <div 
              className="w-4 h-4 rounded mr-2"
              style={{ backgroundColor: plan.color }}
            />
            <span className="text-gray-300 text-sm">{plan.title}</span>
          </div>
        ))}
      </div>
    </div>
  );
}