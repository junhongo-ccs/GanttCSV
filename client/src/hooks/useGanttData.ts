import { useState } from 'react';
import type { GanttTask } from '../types/gantt';
import { transformCsvToGantt as transformFunction } from '../utils/ganttTransformer.ts';

export function useGanttData() {
  const [ganttTasks, setGanttTasks] = useState<GanttTask[]>([]);
  const [isTransforming, setIsTransforming] = useState(false);
  const [transformError, setTransformError] = useState<string | null>(null);

  const transformCsvToGantt = async (csvContent: string, filename: string): Promise<GanttTask[]> => {
    setIsTransforming(true);
    setTransformError(null);

    try {
      const tasks = await transformFunction(csvContent);
      setGanttTasks(tasks);
      return tasks;
    } catch (error) {
      setTransformError(error instanceof Error ? error.message : 'Transformation failed');
      throw error;
    } finally {
      setIsTransforming(false);
    }
  };

  const updateTask = (updatedTask: GanttTask) => {
    setGanttTasks(prevTasks => {
      const index = prevTasks.findIndex(task => task.id === updatedTask.id);
      if (index !== -1) {
        const newTasks = [...prevTasks];
        newTasks[index] = updatedTask;
        return newTasks;
      }
      return prevTasks;
    });
  };

  const addTask = (newTask: GanttTask) => {
    setGanttTasks(prevTasks => [...prevTasks, newTask]);
  };

  const removeTask = (taskId: string) => {
    setGanttTasks(prevTasks => prevTasks.filter(task => task.id !== taskId));
  };

  const clearTasks = () => {
    setGanttTasks([]);
  };

  return {
    ganttTasks,
    isTransforming,
    transformError,
    transformCsvToGantt,
    updateTask,
    addTask,
    removeTask,
    clearTasks,
  };
}