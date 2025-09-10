import { parseCsvContent, validateCsvStructure } from './csvParser';
import type { GanttTask, CsvRow } from '../types/gantt';

export async function transformCsvToGantt(csvContent: string): Promise<GanttTask[]> {
  try {
    // Parse CSV content
    const parsedData = await parseCsvContent(csvContent);
    
    // Validate structure
    validateCsvStructure(parsedData);

    // Transform to Gantt tasks
    const tasks: GanttTask[] = [];
    
    for (let i = 0; i < parsedData.rows.length; i++) {
      const row = parsedData.rows[i];
      
      try {
        const task = transformRowToTask(row, i, parsedData.headers);
        if (task) {
          tasks.push(task);
        }
      } catch (error) {
        console.warn(`Skipping row ${i + 1}: ${error instanceof Error ? error.message : 'Invalid data'}`);
      }
    }

    if (tasks.length === 0) {
      throw new Error('No valid tasks could be created from the CSV data');
    }

    // Resolve dependencies
    resolveDependencies(tasks);

    return tasks;
  } catch (error) {
    throw new Error(`Failed to transform CSV to Gantt data: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

function transformRowToTask(row: CsvRow, index: number, headers: string[]): GanttTask | null {
  // Find column mappings
  const taskNameCol = findColumn(headers, ['task', 'name', 'title', 'taskname', 'task name']);
  const startDateCol = findColumn(headers, ['start', 'startdate', 'start date', 'begin']);
  const endDateCol = findColumn(headers, ['end', 'enddate', 'end date', 'finish']);
  const progressCol = findColumn(headers, ['progress', 'complete', '%', 'percent']);
  const dependenciesCol = findColumn(headers, ['dependencies', 'depends', 'dependency', 'predecessors']);

  if (!taskNameCol || !startDateCol || !endDateCol) {
    throw new Error('Missing required columns');
  }

  const taskName = row[taskNameCol]?.trim();
  const startDate = row[startDateCol]?.trim();
  const endDate = row[endDateCol]?.trim();

  if (!taskName || !startDate || !endDate) {
    throw new Error('Missing required data');
  }

  // Validate and parse dates
  const parsedStartDate = parseDate(startDate);
  const parsedEndDate = parseDate(endDate);

  if (!parsedStartDate || !parsedEndDate) {
    throw new Error('Invalid date format');
  }

  if (parsedStartDate > parsedEndDate) {
    throw new Error('Start date must be before end date');
  }

  // Parse progress
  let progress = 0;
  if (progressCol && row[progressCol]) {
    const progressStr = row[progressCol].replace('%', '').trim();
    const progressNum = parseFloat(progressStr);
    if (!isNaN(progressNum)) {
      progress = Math.max(0, Math.min(100, progressNum));
    }
  }

  // Parse dependencies
  let dependencies: string[] = [];
  if (dependenciesCol && row[dependenciesCol]) {
    const depStr = row[dependenciesCol].trim();
    if (depStr && depStr !== '-' && depStr !== 'none') {
      dependencies = depStr.split(/[,;|]/).map(d => d.trim()).filter(d => d.length > 0);
    }
  }

  return {
    id: `task-${index + 1}`,
    taskName,
    startDate: formatDateForStorage(parsedStartDate),
    endDate: formatDateForStorage(parsedEndDate),
    progress,
    dependencies,
  };
}

function findColumn(headers: string[], patterns: string[]): string | null {
  for (const pattern of patterns) {
    for (const header of headers) {
      if (header.toLowerCase().replace(/\s+/g, '').includes(pattern.replace(/\s+/g, ''))) {
        return header;
      }
    }
  }
  return null;
}

function parseDate(dateStr: string): Date | null {
  // Try various date formats
  const formats = [
    // ISO format
    /^\d{4}-\d{2}-\d{2}$/,
    // US format
    /^\d{1,2}\/\d{1,2}\/\d{4}$/,
    // European format
    /^\d{1,2}\.\d{1,2}\.\d{4}$/,
    // Alternative formats
    /^\d{1,2}-\d{1,2}-\d{4}$/,
  ];

  // First try direct parsing
  let date = new Date(dateStr);
  if (!isNaN(date.getTime())) {
    return date;
  }

  // Try specific format parsing
  if (dateStr.match(/^\d{1,2}\/\d{1,2}\/\d{4}$/)) {
    const [month, day, year] = dateStr.split('/').map(Number);
    date = new Date(year, month - 1, day);
    if (!isNaN(date.getTime())) {
      return date;
    }
  }

  if (dateStr.match(/^\d{1,2}\.\d{1,2}\.\d{4}$/)) {
    const [day, month, year] = dateStr.split('.').map(Number);
    date = new Date(year, month - 1, day);
    if (!isNaN(date.getTime())) {
      return date;
    }
  }

  return null;
}

function formatDateForStorage(date: Date): string {
  return date.toISOString().split('T')[0];
}

function resolveDependencies(tasks: GanttTask[]): void {
  const taskNameMap = new Map<string, string>();
  
  // Create mapping from task names to IDs
  tasks.forEach(task => {
    taskNameMap.set(task.taskName.toLowerCase(), task.id);
  });

  // Resolve dependency names to IDs
  tasks.forEach(task => {
    task.dependencies = task.dependencies
      .map(depName => {
        const depId = taskNameMap.get(depName.toLowerCase());
        return depId || depName; // Keep original if not found
      })
      .filter(dep => dep !== task.id); // Remove self-dependencies
  });
}
