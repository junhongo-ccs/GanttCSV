import React, { useState } from 'react';
import type { GanttTask } from '../types/gantt';

interface DataPreviewProps {
  tasks: GanttTask[];
  onClearData: () => void;
  className?: string;
}

export default function DataPreview({ tasks, onClearData, className = '' }: DataPreviewProps) {
  const [showDetailed, setShowDetailed] = useState(false);

  const chartColors = [
    'hsl(213 94% 68%)',   // chart-1
    'hsl(142 76% 36%)',   // chart-2  
    'hsl(45 93% 47%)',    // chart-3
    'hsl(280 65% 60%)',   // chart-4
    'hsl(12 76% 61%)',    // chart-5
  ];

  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric', 
      year: 'numeric' 
    });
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

  const getProgressColor = (progress: number): string => {
    if (progress === 100) return 'hsl(142 76% 36%)'; // green
    if (progress >= 50) return 'hsl(213 94% 68%)'; // blue
    if (progress > 0) return 'hsl(45 93% 47%)'; // yellow
    return 'hsl(210 20% 90%)'; // gray
  };

  const getStatusClass = (progress: number): string => {
    if (progress === 100) return 'bg-green-100 text-green-700';
    if (progress >= 50) return 'bg-blue-100 text-blue-700';
    if (progress > 0) return 'bg-yellow-100 text-yellow-700';
    return 'bg-gray-100 text-gray-700';
  };

  const getStatusText = (progress: number): string => {
    if (progress === 100) return 'Complete';
    if (progress >= 50) return 'In Progress';
    if (progress > 0) return 'Started';
    return 'Not Started';
  };

  return (
    <div className={`bg-card rounded-lg border border-border shadow-sm ${className}`}>
      <div className="p-6 border-b border-border">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-lg font-semibold text-foreground">Data Preview</h2>
            <p className="text-sm text-muted-foreground">{tasks.length} tasks loaded successfully</p>
          </div>
          <div className="flex items-center space-x-2">
            <button 
              onClick={() => setShowDetailed(!showDetailed)}
              className="px-3 py-1 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
              data-testid="button-toggle-view"
            >
              <i className="fas fa-eye"></i>
              <span className="ml-1 hidden sm:inline">{showDetailed ? 'Simple' : 'Detailed'} View</span>
            </button>
            <button 
              onClick={onClearData}
              className="px-3 py-1 text-sm font-medium text-destructive hover:text-destructive/90 transition-colors"
              data-testid="button-clear-data"
            >
              <i className="fas fa-times"></i>
              <span className="ml-1 hidden sm:inline">Clear</span>
            </button>
          </div>
        </div>
      </div>
      
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-muted">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">Task</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">Start</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">End</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">Duration</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">Progress</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">Status</th>
              {showDetailed && (
                <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">Dependencies</th>
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {tasks.map((task, index) => (
              <tr 
                key={task.id}
                className="hover:bg-muted/30"
                data-testid={`row-task-${index}`}
              >
                <td className="px-4 py-3">
                  <div className="flex items-center space-x-3">
                    <div 
                      className="w-3 h-3 rounded"
                      style={{ backgroundColor: getTaskColor(index) }}
                    ></div>
                    <span className="font-medium text-foreground">{task.taskName}</span>
                  </div>
                </td>
                <td className="px-4 py-3 text-sm text-muted-foreground">{formatDate(task.startDate)}</td>
                <td className="px-4 py-3 text-sm text-muted-foreground">{formatDate(task.endDate)}</td>
                <td className="px-4 py-3 text-sm text-muted-foreground">{calculateDuration(task.startDate, task.endDate)} days</td>
                <td className="px-4 py-3">
                  <div className="flex items-center space-x-2">
                    <div className="w-16 bg-muted rounded-full h-2">
                      <div 
                        className="h-2 rounded-full transition-all duration-300"
                        style={{ 
                          width: `${task.progress}%`, 
                          backgroundColor: getProgressColor(task.progress) 
                        }}
                      ></div>
                    </div>
                    <span className="text-xs text-muted-foreground">{task.progress}%</span>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <span 
                    className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${getStatusClass(task.progress)}`}
                  >
                    {getStatusText(task.progress)}
                  </span>
                </td>
                {showDetailed && (
                  <td className="px-4 py-3 text-xs text-muted-foreground">
                    {task.dependencies.length > 0 ? task.dependencies.join(', ') : '-'}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}