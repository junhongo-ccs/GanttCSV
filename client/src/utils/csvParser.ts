import Papa from 'papaparse';
import type { ParsedCsvData, CsvRow } from '../types/gantt';

export function parseCsvContent(csvContent: string): Promise<ParsedCsvData> {
  return new Promise((resolve, reject) => {
    Papa.parse(csvContent, {
      header: true,
      skipEmptyLines: true,
      transformHeader: (header: string) => header.trim(),
      transform: (value: string) => value.trim(),
      complete: (results) => {
        if (results.errors.length > 0) {
          reject(new Error(`CSV parsing errors: ${results.errors.map(e => e.message).join(', ')}`));
          return;
        }

        const data = results.data as CsvRow[];
        if (data.length === 0) {
          reject(new Error('CSV file is empty or contains no valid data'));
          return;
        }

        resolve({
          headers: results.meta.fields || [],
          rows: data,
        });
      },
      error: (error: any) => {
        reject(new Error(`Failed to parse CSV: ${error.message}`));
      },
    });
  });
}

export function validateCsvStructure(data: ParsedCsvData): void {
  const requiredFields = ['taskname', 'startdate', 'enddate'];
  const headers = data.headers.map(h => h.toLowerCase().replace(/\s+/g, ''));
  
  const missingFields = requiredFields.filter(field => 
    !headers.some(header => header.includes(field) || field.includes(header))
  );

  if (missingFields.length > 0) {
    throw new Error(`Missing required columns: ${missingFields.join(', ')}. Expected columns: Task Name, Start Date, End Date`);
  }

  if (data.rows.length === 0) {
    throw new Error('CSV file contains no data rows');
  }

  // Validate at least one row has all required data
  const validRows = data.rows.filter(row => {
    const values = Object.values(row);
    return values.some(v => v && v.trim().length > 0);
  });

  if (validRows.length === 0) {
    throw new Error('CSV file contains no valid data rows');
  }
}
