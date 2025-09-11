import type { GanttTask, GanttChartOptions } from './types.js';

export class GanttChart {
  private container: HTMLElement;
  private tasks: GanttTask[] = [];
  private options: GanttChartOptions = {
    timeRange: 'quarter',
    showProgress: true,
    showDependencies: true,
    colorScheme: [
      '#3b82f6', '#ef4444', '#10b981', '#f59e0b', 
      '#8b5cf6', '#06b6d4', '#84cc16', '#f97316'
    ]
  };

  constructor(container: HTMLElement) {
    this.container = container;
  }

  setTasks(tasks: GanttTask[]): void {
    this.tasks = tasks;
    this.assignColors();
  }

  setOptions(options: Partial<GanttChartOptions>): void {
    this.options = { ...this.options, ...options };
  }

  render(): void {
    if (this.tasks.length === 0) {
      this.container.innerHTML = '<p style="text-align: center; color: #666; padding: 2rem;">表示するタスクがありません</p>';
      return;
    }

    const { startDate, endDate } = this.getDateRange();
    const timeScale = this.generateTimeScale(startDate, endDate);
    
    this.container.innerHTML = '';
    
    // ヘッダーを作成
    const header = this.createHeader(timeScale);
    this.container.appendChild(header);
    
    // 本体を作成
    const body = this.createBody(timeScale, startDate, endDate);
    this.container.appendChild(body);
  }

  private assignColors(): void {
    this.tasks.forEach((task, index) => {
      task.color = this.options.colorScheme[index % this.options.colorScheme.length];
    });
  }

  private getDateRange(): { startDate: Date; endDate: Date } {
    const dates = this.tasks.flatMap(task => [
      new Date(task.startDate),
      new Date(task.endDate)
    ]);

    const minDate = new Date(Math.min(...dates.map(d => d.getTime())));
    const maxDate = new Date(Math.max(...dates.map(d => d.getTime())));

    // 範囲を少し拡張
    const padding = this.options.timeRange === 'month' ? 7 : 
                   this.options.timeRange === 'quarter' ? 30 : 60;
    
    minDate.setDate(minDate.getDate() - padding);
    maxDate.setDate(maxDate.getDate() + padding);

    return { startDate: minDate, endDate: maxDate };
  }

  private generateTimeScale(startDate: Date, endDate: Date): { date: Date; label: string; width: number }[] {
    const scale: { date: Date; label: string; width: number }[] = [];
    const current = new Date(startDate);
    const unitWidth = this.options.timeRange === 'month' ? 30 : 
                     this.options.timeRange === 'quarter' ? 90 : 180;

    while (current <= endDate) {
      let label: string;
      let nextDate: Date;

      if (this.options.timeRange === 'month') {
        label = `${current.getFullYear()}/${String(current.getMonth() + 1).padStart(2, '0')}`;
        nextDate = new Date(current.getFullYear(), current.getMonth() + 1, 1);
      } else if (this.options.timeRange === 'quarter') {
        const quarter = Math.floor(current.getMonth() / 3) + 1;
        label = `${current.getFullYear()}Q${quarter}`;
        nextDate = new Date(current.getFullYear(), current.getMonth() + 3 - (current.getMonth() % 3), 1);
      } else {
        label = current.getFullYear().toString();
        nextDate = new Date(current.getFullYear() + 1, 0, 1);
      }

      scale.push({ date: new Date(current), label, width: unitWidth });
      current.setTime(nextDate.getTime());
    }

    return scale;
  }

  private createHeader(timeScale: { date: Date; label: string; width: number }[]): HTMLElement {
    const header = document.createElement('div');
    header.className = 'gantt-header';

    // タスク名ヘッダー
    const taskHeader = document.createElement('div');
    taskHeader.className = 'gantt-task-header';
    taskHeader.textContent = 'タスク名';
    header.appendChild(taskHeader);

    // タイムラインヘッダー
    const timelineHeader = document.createElement('div');
    timelineHeader.className = 'gantt-timeline-header';

    const timeScale_div = document.createElement('div');
    timeScale_div.className = 'gantt-timeline-scale';

    timeScale.forEach(scale => {
      const scaleUnit = document.createElement('div');
      scaleUnit.className = 'gantt-scale-unit';
      scaleUnit.style.width = `${scale.width}px`;
      scaleUnit.textContent = scale.label;
      timeScale_div.appendChild(scaleUnit);
    });

    timelineHeader.appendChild(timeScale_div);
    header.appendChild(timelineHeader);

    return header;
  }

  private createBody(timeScale: { date: Date; label: string; width: number }[], startDate: Date, endDate: Date): HTMLElement {
    const body = document.createElement('div');
    body.className = 'gantt-body';

    // タスクリスト
    const taskList = document.createElement('div');
    taskList.className = 'gantt-task-list';

    // タイムライン
    const timeline = document.createElement('div');
    timeline.className = 'gantt-timeline';

    const totalWidth = timeScale.reduce((sum, scale) => sum + scale.width, 0);
    timeline.style.width = `${totalWidth}px`;

    this.tasks.forEach((task) => {
      // タスク行
      const taskRow = document.createElement('div');
      taskRow.className = 'gantt-task-row';
      taskRow.textContent = task.taskName;
      taskList.appendChild(taskRow);

      // タイムライン行
      const timelineRow = document.createElement('div');
      timelineRow.className = 'gantt-timeline-row';

      // ガントバー
      const bar = this.createGanttBar(task, startDate, endDate, totalWidth);
      timelineRow.appendChild(bar);

      timeline.appendChild(timelineRow);
    });

    body.appendChild(taskList);
    body.appendChild(timeline);

    return body;
  }

  private createGanttBar(task: GanttTask, startDate: Date, endDate: Date, totalWidth: number): HTMLElement {
    const taskStart = new Date(task.startDate);
    const taskEnd = new Date(task.endDate);

    const totalDays = (endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24);
    const startOffset = (taskStart.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24);
    const taskDuration = (taskEnd.getTime() - taskStart.getTime()) / (1000 * 60 * 60 * 24);

    const left = (startOffset / totalDays) * totalWidth;
    const width = (taskDuration / totalDays) * totalWidth;

    const bar = document.createElement('div');
    bar.className = 'gantt-bar';
    bar.style.left = `${left}px`;
    bar.style.width = `${Math.max(width, 20)}px`;
    bar.style.backgroundColor = task.color || '#3b82f6';

    // 進捗バー
    if (this.options.showProgress && task.progress > 0) {
      const progressBar = document.createElement('div');
      progressBar.className = 'gantt-bar-progress';
      progressBar.style.width = `${task.progress}%`;
      bar.appendChild(progressBar);
    }

    // ツールチップ
    bar.addEventListener('mouseenter', (e) => {
      this.showTooltip(e, task);
    });

    bar.addEventListener('mouseleave', () => {
      this.hideTooltip();
    });

    return bar;
  }

  private showTooltip(event: MouseEvent, task: GanttTask): void {
    const tooltip = document.createElement('div');
    tooltip.className = 'gantt-tooltip';
    
    const taskNameElement = document.createElement('strong');
    taskNameElement.textContent = task.taskName;
    
    tooltip.appendChild(taskNameElement);
    tooltip.appendChild(document.createElement('br'));
    tooltip.appendChild(document.createTextNode(`開始: ${this.formatDate(new Date(task.startDate))}`));
    tooltip.appendChild(document.createElement('br'));
    tooltip.appendChild(document.createTextNode(`終了: ${this.formatDate(new Date(task.endDate))}`));
    tooltip.appendChild(document.createElement('br'));
    tooltip.appendChild(document.createTextNode(`進捗: ${task.progress}%`));

    document.body.appendChild(tooltip);

    const rect = (event.target as HTMLElement).getBoundingClientRect();
    tooltip.style.left = `${rect.left + rect.width / 2}px`;
    tooltip.style.top = `${rect.top - tooltip.offsetHeight - 5}px`;

    // 画面外に出る場合の調整
    if (tooltip.offsetLeft + tooltip.offsetWidth > window.innerWidth) {
      tooltip.style.left = `${window.innerWidth - tooltip.offsetWidth - 10}px`;
    }
    if (tooltip.offsetLeft < 0) {
      tooltip.style.left = '10px';
    }
  }

  private hideTooltip(): void {
    const tooltip = document.querySelector('.gantt-tooltip');
    if (tooltip) {
      tooltip.remove();
    }
  }

  private formatDate(date: Date): string {
    return `${date.getFullYear()}/${String(date.getMonth() + 1).padStart(2, '0')}/${String(date.getDate()).padStart(2, '0')}`;
  }

  exportData(): string {
    return JSON.stringify({
      tasks: this.tasks,
      options: this.options,
      exportedAt: new Date().toISOString()
    }, null, 2);
  }
}