import React, { useState, useEffect } from 'react';
import type { GanttTask } from '../types/gantt';

interface GanttChartProps {
  tasks: GanttTask[];
  onTaskUpdated: (task: GanttTask) => void;
}

export default function GanttChart({ tasks, onTaskUpdated }: GanttChartProps) {
  const [selectedTimeRange, setSelectedTimeRange] = useState('month');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [selectedTask, setSelectedTask] = useState<GanttTask | null>(null);

  const timeRanges = [
    { value: 'month', label: 'Month' },
    { value: 'quarter', label: 'Quarter' },
    { value: 'year', label: 'Year' }
  ];

  const chartColors = [
    'hsl(213 94% 68%)',   // chart-1
    'hsl(142 76% 36%)',   // chart-2  
    'hsl(45 93% 47%)',    // chart-3
    'hsl(280 65% 60%)',   // chart-4
    'hsl(12 76% 61%)',    // chart-5
  ];

  const legendItems = [
    { label: 'Completed', color: 'hsl(142 76% 36%)' },
    { label: 'In Progress', color: 'hsl(213 94% 68%)' },
    { label: 'Pending', color: 'hsl(45 93% 47%)' },
    { label: 'Not Started', color: 'hsl(210 20% 90%)' },
  ];

  const getEarliestDate = (): Date => {
    if (tasks.length === 0) return new Date();
    return new Date(Math.min(...tasks.map(task => new Date(task.startDate).getTime())));
  };

  const getLatestDate = (): Date => {
    if (tasks.length === 0) return new Date();
    return new Date(Math.max(...tasks.map(task => new Date(task.endDate).getTime())));
  };

  const formatDateShort = (date: Date): string => {
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const formatMonthYear = (date: Date): string => {
    return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
  };

  const calculateDuration = (startDate: string, endDate: string): number => {
    const start = new Date(startDate);
    const end = new Date(endDate);
    const diffTime = Math.abs(end.getTime() - start.getTime());
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  const getTaskColor = (index: number): string => {
    return chartColors[index % chartColors.length];
  };

  const getTaskStyle = (task: GanttTask, index: number) => {
    const totalDuration = getLatestDate().getTime() - getEarliestDate().getTime();
    const taskStart = new Date(task.startDate).getTime() - getEarliestDate().getTime();
    const taskDuration = new Date(task.endDate).getTime() - new Date(task.startDate).getTime();
    
    const left = totalDuration > 0 ? (taskStart / totalDuration) * 100 : 0;
    const width = totalDuration > 0 ? (taskDuration / totalDuration) * 100 : 10;
    
    return {
      left: `${Math.max(0, left)}%`,
      width: `${Math.max(5, width)}%`,
      backgroundColor: getTaskColor(index),
      top: '50%',
      transform: 'translateY(-50%)'
    };
  };

  const getTaskTextClass = (progress: number): string => {
    return progress > 50 ? 'text-white' : 'text-gray-600';
  };

  const selectTask = (task: GanttTask) => {
    setSelectedTask(task);
  };

  const generateTimeColumns = () => {
    const columns = [];
    const startDate = getEarliestDate();
    const endDate = getLatestDate();
    
    if (selectedTimeRange === 'month') {
      // Generate weekly columns
      const current = new Date(startDate);
      while (current <= endDate) {
        columns.push(formatDateShort(current));
        current.setDate(current.getDate() + 7);
      }
    } else if (selectedTimeRange === 'quarter') {
      // Generate monthly columns
      const current = new Date(startDate);
      while (current <= endDate) {
        columns.push(formatMonthYear(current));
        current.setMonth(current.getMonth() + 1);
      }
    } else {
      // Generate quarterly columns
      const current = new Date(startDate);
      while (current <= endDate) {
        columns.push(`Q${Math.floor(current.getMonth() / 3) + 1} ${current.getFullYear()}`);
        current.setMonth(current.getMonth() + 3);
      }
    }
    
    return columns.length > 0 ? columns : ['Timeline'];
  };

  const timeColumns = generateTimeColumns();

  const ganttGridStyle = {
    backgroundImage: `
      linear-gradient(to right, hsl(210 20% 90%) 1px, transparent 1px),
      linear-gradient(to bottom, hsl(210 20% 90%) 1px, transparent 1px)
    `,
    backgroundSize: '60px 40px'
  };

  const handleKeydown = (event: KeyboardEvent) => {
    if (event.key === 'Escape' && isFullscreen) {
      setIsFullscreen(false);
    }
  };

  useEffect(() => {
    document.addEventListener('keydown', handleKeydown);
    return () => {
      document.removeEventListener('keydown', handleKeydown);
    };
  }, [isFullscreen]);

  return (
    <div className="bg-card rounded-lg border border-border shadow-sm">
      <div className="p-6 border-b border-border">
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center space-y-4 sm:space-y-0">
          <div>
            <h2 className="text-lg font-semibold text-foreground">Project Timeline</h2>
            <p className="text-sm text-muted-foreground">Interactive Gantt chart visualization</p>
          </div>
          <div className="flex items-center space-x-2">
            <div className="flex items-center space-x-1 bg-muted rounded-lg p-1">
              {timeRanges.map((range) => (
                <button 
                  key={range.value}
                  onClick={() => setSelectedTimeRange(range.value)}
                  className={`px-3 py-1 text-xs font-medium rounded transition-colors ${
                    selectedTimeRange === range.value 
                      ? 'bg-primary text-primary-foreground' 
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                  data-testid={`button-timerange-${range.value}`}
                >
                  {range.label}
                </button>
              ))}
            </div>
            <button 
              onClick={() => setIsFullscreen(!isFullscreen)}
              className="p-2 text-muted-foreground hover:text-foreground transition-colors"
              data-testid="button-fullscreen"
            >
              <i className="fas fa-expand"></i>
            </button>
          </div>
        </div>
      </div>
      
      {/* Gantt Chart Container */}
      <div className={`p-6 ${isFullscreen ? 'fixed inset-0 z-50 bg-card' : ''}`}>
        <div className="gantt-container overflow-x-auto">
          {/* Time Scale Header */}
          <div className="flex border-b border-border pb-4 mb-4 min-w-max">
            <div className="w-64 flex-shrink-0"></div>
            <div className="flex-1 grid gap-0" style={{ gridTemplateColumns: `repeat(${timeColumns.length}, minmax(60px, 1fr))` }}>
              {timeColumns.map((column, index) => (
                <div 
                  key={index}
                  className="text-center text-xs font-medium text-muted-foreground py-2 border-r border-border last:border-r-0"
                >
                  {column}
                </div>
              ))}
            </div>
          </div>
          
          {/* Gantt Chart Rows */}
          <div className="space-y-2 min-w-max">
            {tasks.map((task, index) => (
              <div 
                key={task.id}
                className="flex items-center"
                data-testid={`gantt-row-${index}`}
              >
                <div className="w-64 flex-shrink-0 pr-4">
                  <div className="flex items-center space-x-3">
                    <div 
                      className="w-3 h-3 rounded"
                      style={{ backgroundColor: getTaskColor(index) }}
                    ></div>
                    <div>
                      <p className="text-sm font-medium text-foreground">{task.taskName}</p>
                      <p className="text-xs text-muted-foreground">
                        {calculateDuration(task.startDate, task.endDate)} days • {task.progress}% complete
                      </p>
                    </div>
                  </div>
                </div>
                
                <div className="flex-1 gantt-grid relative h-10 flex items-center" style={ganttGridStyle}>
                  <div 
                    className="gantt-task absolute h-8 rounded flex items-center px-2 cursor-pointer transition-all duration-200 hover:opacity-80"
                    style={getTaskStyle(task, index)}
                    onClick={() => selectTask(task)}
                    data-testid={`gantt-task-${index}`}
                  >
                    {/* Progress overlay */}
                    {task.progress < 100 && (
                      <div 
                        className="absolute inset-0 rounded opacity-30"
                        style={{ 
                          left: `${task.progress}%`, 
                          backgroundColor: getTaskColor(index)
                        }}
                      ></div>
                    )}
                    <span className={`text-xs font-medium truncate relative z-10 ${getTaskTextClass(task.progress)}`}>
                      {task.taskName}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
          
          {/* Chart Legend */}
          <div className="mt-6 pt-4 border-t border-border">
            <div className="flex flex-wrap items-center gap-4">
              {legendItems.map((legend) => (
                <div 
                  key={legend.label}
                  className="flex items-center space-x-2"
                >
                  <div 
                    className="w-3 h-3 rounded"
                    style={{ backgroundColor: legend.color }}
                  ></div>
                  <span className="text-xs text-muted-foreground">{legend.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}