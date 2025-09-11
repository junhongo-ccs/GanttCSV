import './styles.css';
import { transformCsvToGantt } from './csv.js';
import { GanttChart } from './gantt.js';
import type { GanttTask, GanttChartOptions } from './types.js';

class GanttApp {
  private ganttChart: GanttChart;
  private currentTasks: GanttTask[] = [];

  constructor() {
    this.initializeElements();
    this.setupEventListeners();
    this.ganttChart = new GanttChart(document.getElementById('ganttChart')!);
  }

  private initializeElements(): void {
    // HTML要素の存在確認
    const requiredElements = [
      'csvInput', 'dropZone', 'processing', 'errorMessage', 
      'controls', 'ganttContainer', 'ganttChart'
    ];
    
    for (const id of requiredElements) {
      if (!document.getElementById(id)) {
        console.error(`Required element #${id} not found`);
      }
    }
  }

  private setupEventListeners(): void {
    // ファイル選択ボタン
    const dropZone = document.getElementById('dropZone')!;
    const csvInput = document.getElementById('csvInput')! as HTMLInputElement;
    const selectButton = dropZone.querySelector('.select-button')!;

    selectButton.addEventListener('click', () => {
      csvInput.click();
    });

    // ファイル選択
    csvInput.addEventListener('change', (e) => {
      const target = e.target as HTMLInputElement;
      if (target.files && target.files[0]) {
        this.handleFile(target.files[0]);
      }
    });

    // ドラッグ&ドロップ
    dropZone.addEventListener('dragover', (e) => {
      e.preventDefault();
      dropZone.classList.add('drag-over');
    });

    dropZone.addEventListener('dragleave', (e) => {
      e.preventDefault();
      dropZone.classList.remove('drag-over');
    });

    dropZone.addEventListener('drop', (e) => {
      e.preventDefault();
      dropZone.classList.remove('drag-over');
      
      const files = e.dataTransfer?.files;
      if (files && files[0]) {
        this.handleFile(files[0]);
      }
    });

    // サンプルCSVダウンロード
    const downloadSample = document.getElementById('downloadSample')!;
    downloadSample.addEventListener('click', () => {
      this.downloadSampleCsv();
    });

    // コントロール
    const timeRange = document.getElementById('timeRange')! as HTMLSelectElement;
    const showProgress = document.getElementById('showProgress')! as HTMLInputElement;
    const showDependencies = document.getElementById('showDependencies')! as HTMLInputElement;

    timeRange.addEventListener('change', () => {
      this.updateGanttOptions();
    });

    showProgress.addEventListener('change', () => {
      this.updateGanttOptions();
    });

    showDependencies.addEventListener('change', () => {
      this.updateGanttOptions();
    });

    // エクスポート
    const exportData = document.getElementById('exportData')!;
    exportData.addEventListener('click', () => {
      this.exportData();
    });
  }

  private async handleFile(file: File): Promise<void> {
    if (!file.name.toLowerCase().endsWith('.csv')) {
      this.showError('CSVファイルを選択してください');
      return;
    }

    if (file.size > 5 * 1024 * 1024) { // 5MB制限
      this.showError('ファイルサイズが大きすぎます（5MB以下）');
      return;
    }

    this.showProcessing(true);
    this.hideError();

    try {
      const content = await this.readFileAsText(file);
      const tasks = transformCsvToGantt(content);
      
      this.currentTasks = tasks;
      this.ganttChart.setTasks(tasks);
      this.updateGanttOptions();
      
      this.showGanttChart(true);
      this.showProcessing(false);
      
      this.showSuccess(`${tasks.length}個のタスクを読み込みました`);
    } catch (error) {
      this.showProcessing(false);
      this.showError(error instanceof Error ? error.message : '不明なエラーが発生しました');
    }
  }

  private readFileAsText(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        resolve(e.target?.result as string);
      };
      reader.onerror = () => {
        reject(new Error('ファイル読み込みに失敗しました'));
      };
      reader.readAsText(file, 'UTF-8');
    });
  }

  private updateGanttOptions(): void {
    const timeRange = (document.getElementById('timeRange')! as HTMLSelectElement).value as 'month' | 'quarter' | 'year';
    const showProgress = (document.getElementById('showProgress')! as HTMLInputElement).checked;
    const showDependencies = (document.getElementById('showDependencies')! as HTMLInputElement).checked;

    const options: Partial<GanttChartOptions> = {
      timeRange,
      showProgress,
      showDependencies
    };

    this.ganttChart.setOptions(options);
    this.ganttChart.render();
  }

  private showProcessing(show: boolean): void {
    const processing = document.getElementById('processing')!;
    processing.style.display = show ? 'block' : 'none';
  }

  private showError(message: string): void {
    const errorElement = document.getElementById('errorMessage')!;
    errorElement.textContent = message;
    errorElement.style.display = 'block';
  }

  private hideError(): void {
    const errorElement = document.getElementById('errorMessage')!;
    errorElement.style.display = 'none';
  }

  private showSuccess(message: string): void {
    // 簡単な成功メッセージ（トースト風）
    const toast = document.createElement('div');
    toast.className = 'success-toast';
    toast.textContent = message;
    toast.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      background: #10b981;
      color: white;
      padding: 1rem 1.5rem;
      border-radius: 8px;
      z-index: 1000;
      animation: slideIn 0.3s ease;
    `;

    document.body.appendChild(toast);

    setTimeout(() => {
      toast.remove();
    }, 3000);
  }

  private showGanttChart(show: boolean): void {
    const ganttContainer = document.getElementById('ganttContainer')!;
    const controls = document.getElementById('controls')!;
    
    ganttContainer.style.display = show ? 'block' : 'none';
    controls.style.display = show ? 'flex' : 'none';
  }

  private downloadSampleCsv(): void {
    const sampleData = `Task Name,Start Date,End Date,Progress,Dependencies
プロジェクト計画,2024-01-01,2024-01-15,100,-
要件定義,2024-01-16,2024-01-31,90,プロジェクト計画
設計フェーズ,2024-02-01,2024-02-28,75,要件定義
開発フェーズ1,2024-03-01,2024-04-15,60,設計フェーズ
開発フェーズ2,2024-04-16,2024-05-31,30,開発フェーズ1
テスト&QA,2024-06-01,2024-06-20,10,開発フェーズ2
デプロイ準備,2024-06-21,2024-06-28,0,テスト&QA
本番リリース,2024-06-29,2024-06-30,0,デプロイ準備`;

    this.downloadFile(sampleData, 'sample-gantt.csv', 'text/csv');
  }

  private exportData(): void {
    if (this.currentTasks.length === 0) {
      this.showError('エクスポートするデータがありません');
      return;
    }

    const exportData = this.ganttChart.exportData();
    const filename = `gantt-export-${new Date().toISOString().split('T')[0]}.json`;
    
    this.downloadFile(exportData, filename, 'application/json');
  }

  private downloadFile(content: string, filename: string, mimeType: string): void {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    URL.revokeObjectURL(url);
  }
}

// アプリケーション初期化
document.addEventListener('DOMContentLoaded', () => {
  new GanttApp();
});

// CSS アニメーションを追加
const style = document.createElement('style');
style.textContent = `
  @keyframes slideIn {
    from {
      transform: translateX(100%);
      opacity: 0;
    }
    to {
      transform: translateX(0);
      opacity: 1;
    }
  }
`;
document.head.appendChild(style);