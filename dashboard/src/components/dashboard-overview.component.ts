import { Component, OnInit } from '@angular/core';

interface MetricData {
  title: string;
  value: string;
  change: string;
  changeType: 'increase' | 'decrease' | 'neutral';
  icon: string;
}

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
  selector: 'app-dashboard-overview',
  template: `
    <div class="dashboard-overview">
      <!-- Header -->
      <div class="mb-8">
        <h1 class="text-3xl font-bold text-gray-900 mb-2">Dashboard Overview</h1>
        <p class="text-gray-600">Welcome back! Here's what's happening with your business today.</p>
      </div>

      <!-- Metrics Grid -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <app-metrics-card
          *ngFor="let metric of metrics"
          [title]="metric.title"
          [value]="metric.value"
          [change]="metric.change"
          [changeType]="metric.changeType"
          [icon]="metric.icon"
        ></app-metrics-card>
      </div>

      <!-- Charts Section -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <!-- Revenue Chart -->
        <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div class="flex items-center justify-between mb-4">
            <h3 class="text-lg font-semibold text-gray-900">Revenue Trend</h3>
            <select class="text-sm border border-gray-300 rounded-md px-3 py-1">
              <option>Last 7 days</option>
              <option>Last 30 days</option>
              <option>Last 3 months</option>
            </select>
          </div>
          <app-chart
            [data]="revenueChartData"
            [type]="'line'"
            [height]="300"
          ></app-chart>
        </div>

        <!-- Orders Chart -->
        <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div class="flex items-center justify-between mb-4">
            <h3 class="text-lg font-semibold text-gray-900">Order Distribution</h3>
            <button class="text-sm text-blue-600 hover:text-blue-800">View Details</button>
          </div>
          <app-chart
            [data]="ordersChartData"
            [type]="'doughnut'"
            [height]="300"
          ></app-chart>
        </div>
      </div>

      <!-- Recent Activity -->
      <div class="bg-white rounded-lg shadow-sm border border-gray-200">
        <div class="px-6 py-4 border-b border-gray-200">
          <h3 class="text-lg font-semibold text-gray-900">Recent Activity</h3>
        </div>
        <div class="p-6">
          <div class="space-y-4">
            <div *ngFor="let activity of recentActivities" class="flex items-start space-x-3">
              <div class="flex-shrink-0">
                <div [class]="getActivityIconClass(activity.type)">
                  <span class="text-xs font-medium">{{ getActivityIcon(activity.type) }}</span>
                </div>
              </div>
              <div class="flex-1 min-w-0">
                <p class="text-sm text-gray-900">{{ activity.message }}</p>
                <p class="text-xs text-gray-500">{{ activity.timestamp }}</p>
              </div>
              <div class="flex-shrink-0">
                <span [class]="getActivityBadgeClass(activity.type)">{{ activity.status }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Quick Actions -->
      <div class="mt-8">
        <h3 class="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <button
            *ngFor="let action of quickActions"
            (click)="handleQuickAction(action.id)"
            class="p-4 bg-white rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow text-left"
          >
            <div class="flex items-center space-x-3">
              <div [class]="action.iconClass">
                <span class="text-sm">{{ action.icon }}</span>
              </div>
              <div>
                <p class="text-sm font-medium text-gray-900">{{ action.title }}</p>
                <p class="text-xs text-gray-500">{{ action.description }}</p>
              </div>
            </div>
          </button>
        </div>
      </div>
    </div>
  `,
})
export class DashboardOverviewComponent implements OnInit {
  metrics: MetricData[] = [
    {
      title: 'Total Revenue',
      value: '$45,231',
      change: '+20.1%',
      changeType: 'increase',
      icon: '💰',
    },
    {
      title: 'Total Orders',
      value: '1,234',
      change: '+15.3%',
      changeType: 'increase',
      icon: '📦',
    },
    {
      title: 'Active Users',
      value: '2,345',
      change: '+5.2%',
      changeType: 'increase',
      icon: '👥',
    },
    {
      title: 'Conversion Rate',
      value: '3.24%',
      change: '-2.1%',
      changeType: 'decrease',
      icon: '📈',
    },
  ];

  revenueChartData: ChartData = {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [
      {
        label: 'Revenue',
        data: [12000, 19000, 15000, 25000, 22000, 30000, 28000],
        borderColor: '#3B82F6',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
      },
    ],
  };

  ordersChartData: ChartData = {
    labels: ['Completed', 'Pending', 'Cancelled', 'Processing'],
    datasets: [
      {
        label: 'Orders',
        data: [65, 20, 10, 5],
        borderColor: ['#10B981', '#F59E0B', '#EF4444', '#6366F1'],
        backgroundColor: ['#10B981', '#F59E0B', '#EF4444', '#6366F1'],
      },
    ],
  };

  recentActivities = [
    {
      type: 'order',
      message: 'New order #1234 received from John Doe',
      timestamp: '2 minutes ago',
      status: 'New',
    },
    {
      type: 'user',
      message: 'User Sarah Johnson signed up',
      timestamp: '15 minutes ago',
      status: 'Active',
    },
    {
      type: 'payment',
      message: 'Payment of $299.99 processed successfully',
      timestamp: '1 hour ago',
      status: 'Completed',
    },
    {
      type: 'product',
      message: 'Product "Wireless Headphones" stock is low',
      timestamp: '2 hours ago',
      status: 'Warning',
    },
  ];

  quickActions = [
    {
      id: 'new-product',
      title: 'Add Product',
      description: 'Add a new product to catalog',
      icon: '➕',
      iconClass: 'w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center',
    },
    {
      id: 'view-orders',
      title: 'View Orders',
      description: 'Check recent orders',
      icon: '📋',
      iconClass: 'w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center',
    },
    {
      id: 'analytics',
      title: 'Analytics',
      description: 'View detailed analytics',
      icon: '📊',
      iconClass: 'w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center',
    },
    {
      id: 'reports',
      title: 'Generate Report',
      description: 'Create custom reports',
      icon: '📄',
      iconClass: 'w-8 h-8 bg-orange-100 rounded-lg flex items-center justify-center',
    },
  ];

  ngOnInit() {
    // Initialize component
    this.loadDashboardData();
  }

  loadDashboardData() {
    // Simulate loading dashboard data
    console.log('Loading dashboard data...');
  }

  getActivityIconClass(type: string): string {
    const baseClass = 'w-6 h-6 rounded-full flex items-center justify-center text-white text-xs';
    switch (type) {
      case 'order':
        return `${baseClass} bg-blue-500`;
      case 'user':
        return `${baseClass} bg-green-500`;
      case 'payment':
        return `${baseClass} bg-purple-500`;
      case 'product':
        return `${baseClass} bg-orange-500`;
      default:
        return `${baseClass} bg-gray-500`;
    }
  }

  getActivityIcon(type: string): string {
    switch (type) {
      case 'order':
        return '📦';
      case 'user':
        return '👤';
      case 'payment':
        return '💳';
      case 'product':
        return '📦';
      default:
        return '📋';
    }
  }

  getActivityBadgeClass(type: string): string {
    const baseClass = 'px-2 py-1 text-xs font-medium rounded-full';
    switch (type) {
      case 'order':
        return `${baseClass} bg-blue-100 text-blue-800`;
      case 'user':
        return `${baseClass} bg-green-100 text-green-800`;
      case 'payment':
        return `${baseClass} bg-purple-100 text-purple-800`;
      case 'product':
        return `${baseClass} bg-orange-100 text-orange-800`;
      default:
        return `${baseClass} bg-gray-100 text-gray-800`;
    }
  }

  handleQuickAction(actionId: string) {
    switch (actionId) {
      case 'new-product':
        // Navigate to products MFE
        if ((window as any).dashboardNavigate) {
          (window as any).dashboardNavigate('/products');
        }
        break;
      case 'view-orders':
        console.log('Viewing orders...');
        break;
      case 'analytics':
        // Navigate to analytics
        if ((window as any).dashboardNavigate) {
          (window as any).dashboardNavigate('/dashboard/analytics');
        }
        break;
      case 'reports':
        // Navigate to reports
        if ((window as any).dashboardNavigate) {
          (window as any).dashboardNavigate('/dashboard/reports');
        }
        break;
    }
  }
}