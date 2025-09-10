import { useState } from 'react';
import type { GanttTask } from '../types/gantt';

export function useCSVUpload() {
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const uploadFile = async (file: File, ganttData: GanttTask[]) => {
    setIsUploading(true);
    setUploadError(null);

    try {
      const formData = new FormData();
      formData.append('csvFile', file);
      formData.append('filename', file.name);

      const response = await fetch('/api/csv/upload', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Upload failed');
      }

      const result = await response.json();
      
      // Update with processed Gantt data
      if (ganttData.length > 0) {
        await updateGanttData(result.id, ganttData);
      }

      return result;
    } catch (error) {
      setUploadError(error instanceof Error ? error.message : 'Upload failed');
      throw error;
    } finally {
      setIsUploading(false);
    }
  };

  const updateGanttData = async (fileId: string, tasks: GanttTask[]) => {
    try {
      const response = await fetch(`/api/csv/${fileId}/gantt`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          filename: '',
          tasks,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to update Gantt data');
      }

      return await response.json();
    } catch (error) {
      console.error('Error updating Gantt data:', error);
      throw error;
    }
  };

  return {
    isUploading,
    uploadError,
    uploadFile,
    updateGanttData,
  };
}