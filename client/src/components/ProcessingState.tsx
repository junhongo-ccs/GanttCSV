import React from 'react';

interface ProcessingStateProps {
  progress: number;
  statusText: string;
  className?: string;
}

export default function ProcessingState({ progress, statusText, className = '' }: ProcessingStateProps) {
  return (
    <div className={`bg-card rounded-lg border border-border p-6 shadow-sm ${className}`}>
      <div className="flex items-center space-x-4">
        <div className="w-8 h-8 processing-animation">
          <div className="w-full h-full bg-primary rounded-full"></div>
        </div>
        <div>
          <h3 className="text-lg font-semibold text-foreground">Processing CSV File</h3>
          <p className="text-sm text-muted-foreground">Parsing data and generating Gantt chart...</p>
        </div>
      </div>
      <div className="mt-4">
        <div className="w-full bg-muted rounded-full h-2">
          <div 
            className="bg-primary h-2 rounded-full transition-all duration-300"
            style={{ width: `${progress}%` }}
            data-testid="progress-bar"
          ></div>
        </div>
        <p className="text-xs text-muted-foreground mt-2" data-testid="status-text">{statusText}</p>
      </div>
    </div>
  );
}