import { Component, OnInit } from '@angular/core';

interface AnalyticsData {
  period: string;
  revenue: number;
  orders: number;
  users: number;
  conversionRate: number;
}

interface TrafficSource {
  source: string;
  visitors: number;
  percentage: number;
  change: number;
}

@Component({
  selector: 'app-analytics',
  template: `
<div class="analytics-page">
  <!-- Header -->
  <div class="flex justify-between items-center mb-8">
    <div>
      <h1 class="text-3xl font-bold text-gray-900 mb-2">Analytics</h1>
      <p class="text-gray-600">Detailed insights into your business performance</p>
    </div>
    <div class="flex space-x-3">
      <select 
        [(ngModel)]="selectedPeriod" 
        (ngModelChange)="onPeriodChange()"
        class="border border-gray-300 rounded-md px-3 py-2 text-sm"
      >
        <option value="7d">Last 7 days</option>
        <option value="30d">Last 30 days</option>
        <option value="90d">Last 90 days</option>
        <option value="1y">Last year</option>
      </select>
      <button class="bg-blue-600 text-white px-4 py-2 rounded-md text-sm hover:bg-blue-700">
        Export Report
      </button>
    </div>
  </div>

  <!-- Key Metrics -->
  <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
    <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div class="flex items-center justify-between mb-4">
        <h3 class="text-sm font-medium text-gray-600">Total Revenue</h3>
        <span class="text-2xl">💰</span>
      </div>
      <p class="text-3xl font-bold text-gray-900 mb-2">\${{ formatNumber(totalRevenue) }}</p>
      <div class="flex items-center">
        <span class="text-green-600 text-sm font-medium">↗️ +{{ revenueGrowth }}%</span>
        <span class="text-gray-500 text-sm ml-2">vs last period</span>
      </div>
    </div>

    <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div class="flex items-center justify-between mb-4">
        <h3 class="text-sm font-medium text-gray-600">Conversion Rate</h3>
        <span class="text-2xl">📈</span>
      </div>
      <p class="text-3xl font-bold text-gray-900 mb-2">{{ conversionRate }}%</p>
      <div class="flex items-center">
        <span class="text-green-600 text-sm font-medium">↗️ +0.8%</span>
        <span class="text-gray-500 text-sm ml-2">vs last period</span>
      </div>
    </div>

    <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div class="flex items-center justify-between mb-4">
        <h3 class="text-sm font-medium text-gray-600">Average Order Value</h3>
        <span class="text-2xl">🛒</span>
      </div>
      <p class="text-3xl font-bold text-gray-900 mb-2">\${{ averageOrderValue }}</p>
      <div class="flex items-center">
        <span class="text-red-600 text-sm font-medium">↘️ -2.1%</span>
        <span class="text-gray-500 text-sm ml-2">vs last period</span>
      </div>
    </div>

    <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div class="flex items-center justify-between mb-4">
        <h3 class="text-sm font-medium text-gray-600">Customer Lifetime Value</h3>
        <span class="text-2xl">👥</span>
      </div>
      <p class="text-3xl font-bold text-gray-900 mb-2">\${{ customerLifetimeValue }}</p>
      <div class="flex items-center">
        <span class="text-green-600 text-sm font-medium">↗️ +5.4%</span>
        <span class="text-gray-500 text-sm ml-2">vs last period</span>
      </div>
    </div>
  </div>

  <!-- Charts Section -->
  <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
    <!-- Revenue Trend -->
    <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <h3 class="text-lg font-semibold text-gray-900 mb-4">Revenue Trend</h3>
      <div class="h-64 bg-gray-100 rounded flex items-center justify-center">
        <span class="text-gray-500">Revenue Chart Placeholder</span>
      </div>
    </div>

    <!-- User Acquisition -->
    <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <h3 class="text-lg font-semibold text-gray-900 mb-4">User Acquisition</h3>
      <div class="h-64 bg-gray-100 rounded flex items-center justify-center">
        <span class="text-gray-500">User Acquisition Chart Placeholder</span>
      </div>
    </div>
  </div>

  <!-- Traffic Sources -->
  <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
    <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <h3 class="text-lg font-semibold text-gray-900 mb-4">Traffic Sources</h3>
      <div class="space-y-4">
        <div *ngFor="let source of trafficSources" class="flex items-center justify-between">
          <div class="flex items-center space-x-3">
            <div class="w-3 h-3 rounded-full" [style.background-color]="getSourceColor(source.source)"></div>
            <span class="text-sm font-medium text-gray-900">{{ source.source }}</span>
          </div>
          <div class="flex items-center space-x-4">
            <span class="text-sm text-gray-600">{{ formatNumber(source.visitors) }} visitors</span>
            <span class="text-sm font-medium text-gray-900">{{ source.percentage }}%</span>
            <span [class]="getChangeClass(source.change)" class="text-sm font-medium">
              {{ source.change > 0 ? '+' : '' }}{{ source.change }}%
            </span>
          </div>
        </div>
      </div>
    </div>

    <!-- Top Products -->
    <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <h3 class="text-lg font-semibold text-gray-900 mb-4">Top Performing Products</h3>
      <div class="space-y-4">
        <div *ngFor="let product of topProducts" class="flex items-center justify-between">
          <div class="flex items-center space-x-3">
            <div class="w-10 h-10 bg-gray-200 rounded-lg flex items-center justify-center">
              <span class="text-lg">{{ product.icon }}</span>
            </div>
            <div>
              <p class="text-sm font-medium text-gray-900">{{ product.name }}</p>
              <p class="text-xs text-gray-500">{{ product.category }}</p>
            </div>
          </div>
          <div class="text-right">
            <p class="text-sm font-medium text-gray-900">\${{ formatNumber(product.revenue) }}</p>
            <p class="text-xs text-gray-500">{{ product.sales }} sales</p>
          </div>
        </div>
      </div>
    </div>
  </div>

  <!-- Performance Metrics -->
  <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
    <h3 class="text-lg font-semibold text-gray-900 mb-4">Performance Metrics</h3>
    <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
      <div class="text-center">
        <div class="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
          <span class="text-2xl">⚡</span>
        </div>
        <h4 class="text-lg font-semibold text-gray-900 mb-1">Page Load Speed</h4>
        <p class="text-3xl font-bold text-blue-600 mb-2">1.2s</p>
        <p class="text-sm text-gray-600">Average load time</p>
      </div>
      
      <div class="text-center">
        <div class="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
          <span class="text-2xl">📱</span>
        </div>
        <h4 class="text-lg font-semibold text-gray-900 mb-1">Mobile Traffic</h4>
        <p class="text-3xl font-bold text-green-600 mb-2">68%</p>
        <p class="text-sm text-gray-600">Of total visitors</p>
      </div>
      
      <div class="text-center">
        <div class="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-3">
          <span class="text-2xl">🎯</span>
        </div>
        <h4 class="text-lg font-semibold text-gray-900 mb-1">Bounce Rate</h4>
        <p class="text-3xl font-bold text-purple-600 mb-2">24%</p>
        <p class="text-sm text-gray-600">Users leaving immediately</p>
      </div>
    </div>
  </div>
</div>
  `,
})
export class AnalyticsComponent implements OnInit {
  selectedPeriod = '30d';
  totalRevenue = 145231;
  revenueGrowth = 23.5;
  conversionRate = 3.24;
  averageOrderValue = 89.50;
  customerLifetimeValue = 450;

  revenueChartData = {
    labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
    datasets: [
      {
        label: 'Revenue',
        data: [32000, 45000, 38000, 52000],
        borderColor: '#3B82F6',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
      },
    ],
  };

  userAcquisitionData = {
    labels: ['Organic', 'Paid Ads', 'Social', 'Email', 'Direct'],
    datasets: [
      {
        label: 'New Users',
        data: [1200, 800, 600, 400, 300],
        borderColor: '#10B981',
        backgroundColor: '#10B981',
      },
    ],
  };

  trafficSources: TrafficSource[] = [
    { source: 'Organic Search', visitors: 12450, percentage: 45, change: 12.3 },
    { source: 'Direct Traffic', visitors: 8320, percentage: 30, change: -2.1 },
    { source: 'Social Media', visitors: 4160, percentage: 15, change: 25.7 },
    { source: 'Email Marketing', visitors: 2080, percentage: 7, change: 8.9 },
    { source: 'Paid Advertising', visitors: 832, percentage: 3, change: -5.2 },
  ];

  topProducts = [
    { name: 'Wireless Headphones', category: 'Electronics', revenue: 25400, sales: 127, icon: '🎧' },
    { name: 'Smart Watch', category: 'Wearables', revenue: 18900, sales: 89, icon: '⌚' },
    { name: 'Laptop Stand', category: 'Accessories', revenue: 12300, sales: 156, icon: '💻' },
    { name: 'Phone Case', category: 'Accessories', revenue: 8700, sales: 234, icon: '📱' },
    { name: 'Bluetooth Speaker', category: 'Electronics', revenue: 7200, sales: 98, icon: '🔊' },
  ];

  ngOnInit() {
    this.loadAnalyticsData();
  }

  onPeriodChange() {
    this.loadAnalyticsData();
  }

  loadAnalyticsData() {
    // Simulate loading analytics data based on selected period
    console.log('Loading analytics data for period:', this.selectedPeriod);
    
    // Update data based on period
    switch (this.selectedPeriod) {
      case '7d':
        this.totalRevenue = 45231;
        this.revenueGrowth = 15.2;
        break;
      case '30d':
        this.totalRevenue = 145231;
        this.revenueGrowth = 23.5;
        break;
      case '90d':
        this.totalRevenue = 425000;
        this.revenueGrowth = 18.7;
        break;
      case '1y':
        this.totalRevenue = 1850000;
        this.revenueGrowth = 32.1;
        break;
    }
  }

  formatNumber(num: number): string {
    if (num >= 1000000) {
      return (num / 1000000).toFixed(1) + 'M';
    } else if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'K';
    }
    return num.toString();
  }

  getSourceColor(source: string): string {
    const colors: { [key: string]: string } = {
      'Organic Search': '#10B981',
      'Direct Traffic': '#3B82F6',
      'Social Media': '#8B5CF6',
      'Email Marketing': '#F59E0B',
      'Paid Advertising': '#EF4444',
    };
    return colors[source] || '#6B7280';
  }

  getChangeClass(change: number): string {
    return change > 0 ? 'text-green-600' : change < 0 ? 'text-red-600' : 'text-gray-600';
  }
}