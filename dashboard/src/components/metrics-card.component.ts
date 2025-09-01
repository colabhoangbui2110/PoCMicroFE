import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-metrics-card',
  template: `
    <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div class="flex items-center justify-between">
        <div class="flex-1">
          <p class="text-sm font-medium text-gray-600 mb-1">{{ title }}</p>
          <p class="text-2xl font-bold text-gray-900 mb-2">{{ value }}</p>
          <div class="flex items-center">
            <span [class]="getChangeClass()" class="text-sm font-medium">
              {{ getChangeIcon() }} {{ change }}
            </span>
            <span class="text-sm text-gray-500 ml-2">from last period</span>
          </div>
        </div>
        <div class="flex-shrink-0">
          <div class="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center">
            <span class="text-2xl">{{ icon }}</span>
          </div>
        </div>
      </div>
    </div>
  `,
})
export class MetricsCardComponent {
  @Input() title: string = '';
  @Input() value: string = '';
  @Input() change: string = '';
  @Input() changeType: 'increase' | 'decrease' | 'neutral' = 'neutral';
  @Input() icon: string = '';

  getChangeClass(): string {
    switch (this.changeType) {
      case 'increase':
        return 'text-green-600';
      case 'decrease':
        return 'text-red-600';
      default:
        return 'text-gray-600';
    }
  }

  getChangeIcon(): string {
    switch (this.changeType) {
      case 'increase':
        return '↗️';
      case 'decrease':
        return '↘️';
      default:
        return '➡️';
    }
  }
}