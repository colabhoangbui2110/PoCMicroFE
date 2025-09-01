import { Component, Input, OnInit, ElementRef, ViewChild, AfterViewInit } from '@angular/core';

interface ChartData {
  labels: string[];
  datasets: {
    label: string;
    data: number[];
    borderColor: string | string[];
    backgroundColor: string | string[];
  }[];
}

@Component({
  selector: 'app-chart',
  template: `
    <div class="chart-container" [style.height.px]="height">
      <canvas #chartCanvas class="w-full h-full"></canvas>
    </div>
  `,
})
export class ChartComponent implements OnInit, AfterViewInit {
  @Input() data: ChartData = { labels: [], datasets: [] };
  @Input() type: 'line' | 'bar' | 'doughnut' | 'pie' = 'line';
  @Input() height: number = 300;
  @ViewChild('chartCanvas', { static: true }) chartCanvas!: ElementRef<HTMLCanvasElement>;

  ngOnInit() {
    // Component initialization
  }

  ngAfterViewInit() {
    this.renderChart();
  }

  private renderChart() {
    const canvas = this.chartCanvas.nativeElement;
    const ctx = canvas.getContext('2d');
    
    if (!ctx) return;

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Set canvas size
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width;
    canvas.height = rect.height;

    // Render based on chart type
    switch (this.type) {
      case 'line':
        this.renderLineChart(ctx, canvas);
        break;
      case 'bar':
        this.renderBarChart(ctx, canvas);
        break;
      case 'doughnut':
      case 'pie':
        this.renderDoughnutChart(ctx, canvas);
        break;
    }
  }

  private renderLineChart(ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement) {
    const { width, height } = canvas;
    const padding = 40;
    const chartWidth = width - 2 * padding;
    const chartHeight = height - 2 * padding;

    if (!this.data.datasets.length) return;

    const dataset = this.data.datasets[0];
    const maxValue = Math.max(...dataset.data);
    const minValue = Math.min(...dataset.data);
    const valueRange = maxValue - minValue || 1;

    // Draw grid lines
    ctx.strokeStyle = '#e5e7eb';
    ctx.lineWidth = 1;
    
    // Horizontal grid lines
    for (let i = 0; i <= 5; i++) {
      const y = padding + (chartHeight / 5) * i;
      ctx.beginPath();
      ctx.moveTo(padding, y);
      ctx.lineTo(width - padding, y);
      ctx.stroke();
    }

    // Vertical grid lines
    const stepX = chartWidth / (this.data.labels.length - 1);
    for (let i = 0; i < this.data.labels.length; i++) {
      const x = padding + stepX * i;
      ctx.beginPath();
      ctx.moveTo(x, padding);
      ctx.lineTo(x, height - padding);
      ctx.stroke();
    }

    // Draw line
    ctx.strokeStyle = dataset.borderColor as string;
    ctx.lineWidth = 2;
    ctx.beginPath();

    dataset.data.forEach((value, index) => {
      const x = padding + stepX * index;
      const y = height - padding - ((value - minValue) / valueRange) * chartHeight;
      
      if (index === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    });

    ctx.stroke();

    // Draw points
    ctx.fillStyle = dataset.borderColor as string;
    dataset.data.forEach((value, index) => {
      const x = padding + stepX * index;
      const y = height - padding - ((value - minValue) / valueRange) * chartHeight;
      
      ctx.beginPath();
      ctx.arc(x, y, 4, 0, 2 * Math.PI);
      ctx.fill();
    });

    // Draw labels
    ctx.fillStyle = '#6b7280';
    ctx.font = '12px Inter';
    ctx.textAlign = 'center';
    
    this.data.labels.forEach((label, index) => {
      const x = padding + stepX * index;
      ctx.fillText(label, x, height - 10);
    });
  }

  private renderBarChart(ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement) {
    const { width, height } = canvas;
    const padding = 40;
    const chartWidth = width - 2 * padding;
    const chartHeight = height - 2 * padding;

    if (!this.data.datasets.length) return;

    const dataset = this.data.datasets[0];
    const maxValue = Math.max(...dataset.data);
    const barWidth = chartWidth / this.data.labels.length * 0.6;
    const barSpacing = chartWidth / this.data.labels.length;

    // Draw bars
    ctx.fillStyle = dataset.backgroundColor as string;
    
    dataset.data.forEach((value, index) => {
      const barHeight = (value / maxValue) * chartHeight;
      const x = padding + barSpacing * index + (barSpacing - barWidth) / 2;
      const y = height - padding - barHeight;
      
      ctx.fillRect(x, y, barWidth, barHeight);
    });

    // Draw labels
    ctx.fillStyle = '#6b7280';
    ctx.font = '12px Inter';
    ctx.textAlign = 'center';
    
    this.data.labels.forEach((label, index) => {
      const x = padding + barSpacing * index + barSpacing / 2;
      ctx.fillText(label, x, height - 10);
    });
  }

  private renderDoughnutChart(ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement) {
    const { width, height } = canvas;
    const centerX = width / 2;
    const centerY = height / 2;
    const radius = Math.min(width, height) / 2 - 40;
    const innerRadius = radius * 0.6;

    if (!this.data.datasets.length) return;

    const dataset = this.data.datasets[0];
    const total = dataset.data.reduce((sum, value) => sum + value, 0);
    const colors = dataset.backgroundColor as string[];

    let currentAngle = -Math.PI / 2;

    dataset.data.forEach((value, index) => {
      const sliceAngle = (value / total) * 2 * Math.PI;
      
      // Draw slice
      ctx.fillStyle = colors[index] || '#6b7280';
      ctx.beginPath();
      ctx.arc(centerX, centerY, radius, currentAngle, currentAngle + sliceAngle);
      ctx.arc(centerX, centerY, innerRadius, currentAngle + sliceAngle, currentAngle, true);
      ctx.closePath();
      ctx.fill();

      // Draw label
      const labelAngle = currentAngle + sliceAngle / 2;
      const labelRadius = (radius + innerRadius) / 2;
      const labelX = centerX + Math.cos(labelAngle) * labelRadius;
      const labelY = centerY + Math.sin(labelAngle) * labelRadius;
      
      ctx.fillStyle = '#ffffff';
      ctx.font = '12px Inter';
      ctx.textAlign = 'center';
      ctx.fillText(`${Math.round((value / total) * 100)}%`, labelX, labelY);

      currentAngle += sliceAngle;
    });

    // Draw legend
    const legendX = width - 120;
    let legendY = 40;
    
    this.data.labels.forEach((label, index) => {
      // Color box
      ctx.fillStyle = colors[index] || '#6b7280';
      ctx.fillRect(legendX, legendY, 12, 12);
      
      // Label text
      ctx.fillStyle = '#374151';
      ctx.font = '12px Inter';
      ctx.textAlign = 'left';
      ctx.fillText(label, legendX + 20, legendY + 9);
      
      legendY += 20;
    });
  }
}