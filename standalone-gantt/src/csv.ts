import type { ParsedCsvData, CsvRow, GanttTask } from './types.js';

// シンプルなCSVパーサー（PapaParse の代替）
export function parseCsvContent(csvContent: string): ParsedCsvData {
  const lines = csvContent.trim().split(/\r?\n/);
  
  if (lines.length === 0) {
    throw new Error('CSVファイルが空です');
  }
  
  const headers = parseCSVLine(lines[0]).map(h => h.trim());
  
  if (headers.length === 0) {
    throw new Error('有効なヘッダーが見つかりません');
  }
  
  const rows: CsvRow[] = [];
  
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim();
    if (line.length === 0) continue;
    
    const values = parseCSVLine(line);
    const row: CsvRow = {};
    
    for (let j = 0; j < headers.length; j++) {
      row[headers[j]] = values[j]?.trim() || '';
    }
    
    // 空行をスキップ
    if (Object.values(row).some(v => v.length > 0)) {
      rows.push(row);
    }
  }
  
  return { headers, rows };
}

// CSVの1行をパースする関数
function parseCSVLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;
  
  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    
    if (char === '"') {
      if (inQuotes && line[i + 1] === '"') {
        // エスケープされたクォート
        current += '"';
        i++; // 次の文字をスキップ
      } else {
        // クォートの開始/終了
        inQuotes = !inQuotes;
      }
    } else if (char === ',' && !inQuotes) {
      // カンマ区切り
      result.push(current);
      current = '';
    } else {
      current += char;
    }
  }
  
  result.push(current);
  return result;
}

export function validateCsvStructure(data: ParsedCsvData): void {
  // 必要な列の検索パターン
  const taskNamePatterns = ['task', 'name', 'title', 'taskname', 'task name', 'タスク', 'タスク名'];
  const startDatePatterns = ['start', 'startdate', 'start date', 'begin', '開始', '開始日'];
  const endDatePatterns = ['end', 'enddate', 'end date', 'finish', '終了', '終了日'];
  
  const headers = data.headers.map(h => h.toLowerCase().replace(/\s+/g, ''));
  
  const hasTaskName = taskNamePatterns.some(pattern => 
    headers.some(header => header.includes(pattern.replace(/\s+/g, '')))
  );
  
  const hasStartDate = startDatePatterns.some(pattern => 
    headers.some(header => header.includes(pattern.replace(/\s+/g, '')))
  );
  
  const hasEndDate = endDatePatterns.some(pattern => 
    headers.some(header => header.includes(pattern.replace(/\s+/g, '')))
  );
  
  if (!hasTaskName || !hasStartDate || !hasEndDate) {
    throw new Error(`必要な列が不足しています。必要な列: タスク名, 開始日, 終了日`);
  }
  
  if (data.rows.length === 0) {
    throw new Error('CSVファイルにデータが含まれていません');
  }
}

export function transformCsvToGantt(csvContent: string): GanttTask[] {
  try {
    // CSVをパース
    const parsedData = parseCsvContent(csvContent);
    
    // 構造を検証
    validateCsvStructure(parsedData);
    
    // ガントタスクに変換
    const tasks: GanttTask[] = [];
    
    for (let i = 0; i < parsedData.rows.length; i++) {
      const row = parsedData.rows[i];
      
      try {
        const task = transformRowToTask(row, i, parsedData.headers);
        if (task) {
          tasks.push(task);
        }
      } catch (error) {
        console.warn(`行 ${i + 1} をスキップしました: ${error instanceof Error ? error.message : '無効なデータ'}`);
      }
    }
    
    if (tasks.length === 0) {
      throw new Error('有効なタスクが作成できませんでした');
    }
    
    // 依存関係を解決
    resolveDependencies(tasks);
    
    return tasks;
  } catch (error) {
    throw new Error(`CSV変換に失敗しました: ${error instanceof Error ? error.message : '不明なエラー'}`);
  }
}

function transformRowToTask(row: CsvRow, index: number, headers: string[]): GanttTask | null {
  // 列のマッピングを検索
  const taskNameCol = findColumn(headers, ['task', 'name', 'title', 'taskname', 'task name', 'タスク', 'タスク名']);
  const startDateCol = findColumn(headers, ['start', 'startdate', 'start date', 'begin', '開始', '開始日']);
  const endDateCol = findColumn(headers, ['end', 'enddate', 'end date', 'finish', '終了', '終了日']);
  const progressCol = findColumn(headers, ['progress', 'complete', '%', 'percent', '進捗', '進捗率']);
  const dependenciesCol = findColumn(headers, ['dependencies', 'depends', 'dependency', 'predecessors', '依存', '依存関係']);
  
  if (!taskNameCol || !startDateCol || !endDateCol) {
    throw new Error('必要な列が見つかりません');
  }
  
  const taskName = row[taskNameCol]?.trim();
  const startDate = row[startDateCol]?.trim();
  const endDate = row[endDateCol]?.trim();
  
  if (!taskName || !startDate || !endDate) {
    throw new Error('必要なデータが不足しています');
  }
  
  // 日付の検証とパース
  const parsedStartDate = parseDate(startDate);
  const parsedEndDate = parseDate(endDate);
  
  if (!parsedStartDate || !parsedEndDate) {
    throw new Error('無効な日付形式です');
  }
  
  if (parsedStartDate > parsedEndDate) {
    throw new Error('開始日は終了日より前である必要があります');
  }
  
  // 進捗の解析
  let progress = 0;
  if (progressCol && row[progressCol]) {
    const progressStr = row[progressCol].replace('%', '').trim();
    const progressNum = parseFloat(progressStr);
    if (!isNaN(progressNum)) {
      progress = Math.max(0, Math.min(100, progressNum));
    }
  }
  
  // 依存関係の解析
  let dependencies: string[] = [];
  if (dependenciesCol && row[dependenciesCol]) {
    const depStr = row[dependenciesCol].trim();
    if (depStr && depStr !== '-' && depStr !== 'none' && depStr !== 'なし') {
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
  // 直接パースを試行
  let date = new Date(dateStr);
  if (!isNaN(date.getTime())) {
    return date;
  }
  
  // 日本の日付形式を試行 (YYYY/MM/DD, YYYY-MM-DD)
  if (dateStr.match(/^\d{4}[\/\-]\d{1,2}[\/\-]\d{1,2}$/)) {
    const parts = dateStr.split(/[\/\-]/);
    date = new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2]));
    if (!isNaN(date.getTime())) {
      return date;
    }
  }
  
  // US形式を試行 (MM/DD/YYYY)
  if (dateStr.match(/^\d{1,2}\/\d{1,2}\/\d{4}$/)) {
    const [month, day, year] = dateStr.split('/').map(Number);
    date = new Date(year, month - 1, day);
    if (!isNaN(date.getTime())) {
      return date;
    }
  }
  
  // ヨーロッパ形式を試行 (DD.MM.YYYY)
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
  
  // タスク名からIDへのマッピングを作成
  tasks.forEach(task => {
    taskNameMap.set(task.taskName.toLowerCase(), task.id);
  });
  
  // 依存関係名をIDに解決
  tasks.forEach(task => {
    task.dependencies = task.dependencies
      .map(depName => {
        const depId = taskNameMap.get(depName.toLowerCase());
        return depId || depName; // 見つからない場合は元の名前を保持
      })
      .filter(dep => dep !== task.id); // 自己参照を除去
  });
}