import React from 'react';

interface EmptyStateProps {
  onUploadRequested: () => void;
  onSampleRequested: () => void;
}

export default function EmptyState({ onUploadRequested, onSampleRequested }: EmptyStateProps) {
  return (
    <div className="text-center py-12">
      <div className="w-24 h-24 mx-auto bg-muted rounded-full flex items-center justify-center mb-6">
        <i className="fas fa-chart-gantt text-4xl text-muted-foreground"></i>
      </div>
      <h3 className="text-lg font-semibold text-foreground mb-2">Ready to visualize your project timeline?</h3>
      <p className="text-muted-foreground mb-6 max-w-md mx-auto">
        Upload a CSV file with your project tasks to generate an interactive Gantt chart. 
        Perfect for project planning and timeline visualization.
      </p>
      <div className="flex flex-col sm:flex-row gap-3 justify-center">
        <button 
          onClick={onUploadRequested}
          className="inline-flex items-center px-4 py-2 bg-primary text-primary-foreground text-sm font-medium rounded-md hover:bg-primary/90 transition-colors"
          data-testid="button-upload-csv"
        >
          <i className="fas fa-upload mr-2"></i>
          Upload CSV File
        </button>
        <button 
          onClick={onSampleRequested}
          className="inline-flex items-center px-4 py-2 border border-border text-sm font-medium rounded-md text-foreground hover:bg-muted/50 transition-colors"
          data-testid="button-download-sample"
        >
          <i className="fas fa-download mr-2"></i>
          Download Sample CSV
        </button>
      </div>
    </div>
  );
}