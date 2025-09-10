import React, { useState, useCallback } from 'react';
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import FileUpload from './components/FileUpload.tsx';
import DataPreview from './components/DataPreview.tsx';
import GanttChart from './components/GanttChart.tsx';
import ProcessingState from './components/ProcessingState.tsx';
import EmptyState from './components/EmptyState.tsx';
import { useCSVUpload } from './hooks/useCSVUpload.ts';
import { useGanttData } from './hooks/useGanttData.ts';
import type { GanttTask } from './types/gantt';

function AppContent() {
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingProgress, setProcessingProgress] = useState(0);
  const [processingStatus, setProcessingStatus] = useState('');
  const [ganttData, setGanttData] = useState<GanttTask[]>([]);
  const [toast, setToast] = useState({
    show: false,
    type: 'success' as 'success' | 'error',
    title: '',
    message: ''
  });

  const { uploadFile } = useCSVUpload();
  const { transformCsvToGantt, updateTask } = useGanttData();

  const showToast = useCallback((type: 'success' | 'error', title: string, message: string) => {
    setToast({ show: true, type, title, message });
    setTimeout(() => {
      setToast(prev => ({ ...prev, show: false }));
    }, 5000);
  }, []);

  const handleFileUploaded = useCallback(async (file: File, csvContent: string) => {
    try {
      setIsProcessing(true);
      setProcessingProgress(20);
      setProcessingStatus('Validating CSV structure...');

      const transformedData = await transformCsvToGantt(csvContent, file.name);
      
      setProcessingProgress(80);
      setProcessingStatus('Generating Gantt chart...');

      await uploadFile(file, transformedData);
      
      setGanttData(transformedData);
      
      setProcessingProgress(100);
      setProcessingStatus('Complete!');
      
      setTimeout(() => {
        setIsProcessing(false);
        showToast('success', 'CSV uploaded successfully!', `${transformedData.length} tasks processed and chart generated.`);
      }, 500);

    } catch (error) {
      setIsProcessing(false);
      console.error('File upload error:', error);
      showToast('error', 'Upload failed', 'Please check your CSV format and try again.');
    }
  }, [transformCsvToGantt, uploadFile, showToast]);

  const handleTaskUpdated = useCallback((updatedTask: GanttTask) => {
    setGanttData(prevData => {
      const index = prevData.findIndex(task => task.id === updatedTask.id);
      if (index !== -1) {
        const newData = [...prevData];
        newData[index] = updatedTask;
        updateTask(updatedTask);
        return newData;
      }
      return prevData;
    });
  }, [updateTask]);

  const clearData = useCallback(() => {
    setGanttData([]);
    showToast('success', 'Data cleared', 'You can now upload a new CSV file.');
  }, [showToast]);

  const handleExport = useCallback(() => {
    if (ganttData.length === 0) return;
    
    const dataStr = JSON.stringify(ganttData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'gantt-data.json';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    showToast('success', 'Export complete', 'Gantt data downloaded as JSON file.');
  }, [ganttData, showToast]);

  const scrollToUpload = useCallback(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const downloadSample = useCallback(() => {
    const sampleCsv = `Task Name,Start Date,End Date,Progress,Dependencies
Project Planning,2024-01-01,2024-01-15,100,-
Development Phase 1,2024-01-16,2024-02-28,75,Project Planning
Testing & QA,2024-03-01,2024-03-15,30,Development Phase 1
Deployment,2024-03-16,2024-03-22,0,Testing & QA
Post-Launch Support,2024-03-23,2024-04-22,0,Deployment`;

    const blob = new Blob([sampleCsv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'sample-project.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    showToast('success', 'Sample downloaded', 'Use this template to format your CSV file.');
  }, [showToast]);

  return (
    <div className="bg-background text-foreground min-h-screen">
      {/* Header */}
      <header className="border-b border-border bg-card shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <i className="fas fa-chart-gantt text-primary-foreground text-sm"></i>
              </div>
              <div>
                <h1 className="text-xl font-semibold text-foreground">CSV to Gantt</h1>
                <p className="text-sm text-muted-foreground">Project timeline visualizer</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <button 
                onClick={handleExport}
                disabled={ganttData.length === 0}
                className={`hidden sm:flex items-center space-x-2 px-3 py-2 text-sm font-medium transition-colors ${
                  ganttData.length > 0 
                    ? 'text-foreground hover:text-primary' 
                    : 'text-muted-foreground cursor-not-allowed'
                }`}
                data-testid="button-export"
              >
                <i className="fas fa-download"></i>
                <span>Export</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <FileUpload 
          onFileUploaded={handleFileUploaded}
          onProcessing={setIsProcessing}
          disabled={isProcessing}
          className="mb-8"
        />

        {isProcessing && (
          <ProcessingState 
            progress={processingProgress}
            statusText={processingStatus}
            className="mb-8"
          />
        )}

        {ganttData.length > 0 && !isProcessing && (
          <>
            <DataPreview 
              tasks={ganttData}
              onClearData={clearData}
              className="mb-8"
            />
            <GanttChart 
              tasks={ganttData}
              onTaskUpdated={handleTaskUpdated}
            />
          </>
        )}

        {(ganttData.length === 0 || !ganttData) && !isProcessing && (
          <EmptyState 
            onUploadRequested={scrollToUpload}
            onSampleRequested={downloadSample}
          />
        )}
      </main>

      {/* Toast Notifications */}
      {toast.show && (
        <div className="fixed top-4 right-4 z-50">
          <div 
            className={`bg-card border rounded-lg shadow-lg p-4 max-w-sm transition-all duration-300 ${
              toast.type === 'error' ? 'border-destructive' : 'border-border'
            }`}
          >
            <div className="flex items-start space-x-3">
              <div 
                className={`w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 ${
                  toast.type === 'error' ? 'bg-destructive' : 'bg-chart-2'
                }`}
              >
                <i 
                  className={`text-xs text-white ${
                    toast.type === 'error' ? 'fas fa-exclamation' : 'fas fa-check'
                  }`}
                ></i>
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-foreground">{toast.title}</p>
                <p className="text-xs text-muted-foreground mt-1">{toast.message}</p>
              </div>
              <button 
                onClick={() => setToast(prev => ({ ...prev, show: false }))}
                className="text-muted-foreground hover:text-foreground"
                data-testid="button-dismiss-toast"
              >
                <i className="fas fa-times text-xs"></i>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <AppContent />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
