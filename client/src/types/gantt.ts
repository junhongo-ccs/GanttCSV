export interface GanttTask {
  id: string;
  taskName: string;
  startDate: string;
  endDate: string;
  progress: number;
  dependencies: string[];
  color?: string;
}

export interface GanttChartOptions {
  timeRange: 'month' | 'quarter' | 'year';
  showProgress: boolean;
  showDependencies: boolean;
  colorScheme: string[];
}

export interface CsvRow {
  [key: string]: string;
}

export interface ParsedCsvData {
  headers: string[];
  rows: CsvRow[];
}
