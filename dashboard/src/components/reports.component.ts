import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';

interface Report {
  id: string;
  name: string;
  description: string;
  type: 'sales' | 'users' | 'products' | 'financial';
  lastGenerated: string;
  status: 'ready' | 'generating' | 'error';
  size: string;
}

interface ReportTemplate {
  id: string;
  name: string;
  description: string;
  type: 'sales' | 'users' | 'products' | 'financial';
  icon: string;
  fields: string[];
}

@Component({
  selector: 'app-reports',
  template: `
    <div class="reports-page">
      <!-- Header -->
      <div class="flex justify-between items-center mb-8">
        <div>
          <h1 class="text-3xl font-bold text-gray-900 mb-2">Reports</h1>
          <p class="text-gray-600">Generate and manage business reports</p>
        </div>
        <button 
          (click)="showCreateModal = true"
          class="bg-blue-600 text-white px-4 py-2 rounded-md text-sm hover:bg-blue-700 flex items-center space-x-2"
        >
          <span>📊</span>
          <span>Create Report</span>
        </button>
      </div>

      <!-- Report Templates -->
      <div class="mb-8">
        <h2 class="text-xl font-semibold text-gray-900 mb-4">Quick Reports</h2>
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div 
            *ngFor="let template of reportTemplates"
            (click)="generateQuickReport(template)"
            class="bg-white rounded-lg shadow-sm border border-gray-200 p-4 hover:shadow-md transition-shadow cursor-pointer"
          >
            <div class="flex items-center space-x-3 mb-3">
              <div class="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                <span class="text-lg">{{ template.icon }}</span>
              </div>
              <div>
                <h3 class="text-sm font-semibold text-gray-900">{{ template.name }}</h3>
                <p class="text-xs text-gray-500">{{ template.type | titlecase }}</p>
              </div>
            </div>
            <p class="text-xs text-gray-600">{{ template.description }}</p>
          </div>
        </div>
      </div>

      <!-- Recent Reports -->
      <div class="bg-white rounded-lg shadow-sm border border-gray-200">
        <div class="px-6 py-4 border-b border-gray-200">
          <div class="flex justify-between items-center">
            <h2 class="text-xl font-semibold text-gray-900">Recent Reports</h2>
            <div class="flex space-x-2">
              <select class="text-sm border border-gray-300 rounded-md px-3 py-1">
                <option value="all">All Types</option>
                <option value="sales">Sales</option>
                <option value="users">Users</option>
                <option value="products">Products</option>
                <option value="financial">Financial</option>
              </select>
              <button class="text-sm text-blue-600 hover:text-blue-800">Refresh</button>
            </div>
          </div>
        </div>
        
        <div class="p-6">
          <div class="space-y-4">
            <div *ngFor="let report of reports" class="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
              <div class="flex items-center space-x-4">
                <div class="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
                  <span class="text-lg">{{ getReportIcon(report.type) }}</span>
                </div>
                <div>
                  <h3 class="text-sm font-semibold text-gray-900">{{ report.name }}</h3>
                  <p class="text-xs text-gray-500">{{ report.description }}</p>
                  <div class="flex items-center space-x-4 mt-1">
                    <span class="text-xs text-gray-500">Generated: {{ report.lastGenerated }}</span>
                    <span class="text-xs text-gray-500">Size: {{ report.size }}</span>
                  </div>
                </div>
              </div>
              
              <div class="flex items-center space-x-3">
                <span [class]="getStatusClass(report.status)" class="px-2 py-1 text-xs font-medium rounded-full">
                  {{ report.status | titlecase }}
                </span>
                
                <div class="flex space-x-2">
                  <button 
                    *ngIf="report.status === 'ready'"
                    (click)="downloadReport(report)"
                    class="text-blue-600 hover:text-blue-800 text-sm"
                  >
                    Download
                  </button>
                  <button 
                    (click)="viewReport(report)"
                    class="text-gray-600 hover:text-gray-800 text-sm"
                  >
                    View
                  </button>
                  <button 
                    (click)="deleteReport(report)"
                    class="text-red-600 hover:text-red-800 text-sm"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          </div>
          
          <div *ngIf="reports.length === 0" class="text-center py-8">
            <div class="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <span class="text-2xl">📊</span>
            </div>
            <h3 class="text-lg font-medium text-gray-900 mb-2">No reports yet</h3>
            <p class="text-gray-600 mb-4">Create your first report to get started</p>
            <button 
              (click)="showCreateModal = true"
              class="bg-blue-600 text-white px-4 py-2 rounded-md text-sm hover:bg-blue-700"
            >
              Create Report
            </button>
          </div>
        </div>
      </div>

      <!-- Create Report Modal -->
      <div *ngIf="showCreateModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div class="bg-white rounded-lg shadow-xl max-w-md w-full mx-4">
          <div class="px-6 py-4 border-b border-gray-200">
            <h3 class="text-lg font-semibold text-gray-900">Create Custom Report</h3>
          </div>
          
          <form [formGroup]="createReportForm" (ngSubmit)="createReport()" class="p-6">
            <div class="space-y-4">
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Report Name</label>
                <input 
                  type="text" 
                  formControlName="name"
                  class="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
                  placeholder="Enter report name"
                >
              </div>
              
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea 
                  formControlName="description"
                  rows="3"
                  class="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
                  placeholder="Describe what this report will contain"
                ></textarea>
              </div>
              
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Report Type</label>
                <select 
                  formControlName="type"
                  class="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
                >
                  <option value="sales">Sales Report</option>
                  <option value="users">User Analytics</option>
                  <option value="products">Product Performance</option>
                  <option value="financial">Financial Summary</option>
                </select>
              </div>
              
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Date Range</label>
                <div class="grid grid-cols-2 gap-3">
                  <input 
                    type="date" 
                    formControlName="startDate"
                    class="border border-gray-300 rounded-md px-3 py-2 text-sm"
                  >
                  <input 
                    type="date" 
                    formControlName="endDate"
                    class="border border-gray-300 rounded-md px-3 py-2 text-sm"
                  >
                </div>
              </div>
              
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Format</label>
                <select 
                  formControlName="format"
                  class="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
                >
                  <option value="pdf">PDF</option>
                  <option value="excel">Excel</option>
                  <option value="csv">CSV</option>
                </select>
              </div>
            </div>
            
            <div class="flex justify-end space-x-3 mt-6">
              <button 
                type="button"
                (click)="showCreateModal = false"
                class="px-4 py-2 text-sm text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50"
              >
                Cancel
              </button>
              <button 
                type="submit"
                [disabled]="createReportForm.invalid || isGenerating"
                class="px-4 py-2 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
              >
                {{ isGenerating ? 'Generating...' : 'Generate Report' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  `,
})
export class ReportsComponent implements OnInit {
  showCreateModal = false;
  isGenerating = false;
  createReportForm: FormGroup;

  reportTemplates: ReportTemplate[] = [
    {
      id: 'sales-summary',
      name: 'Sales Summary',
      description: 'Overview of sales performance',
      type: 'sales',
      icon: '💰',
      fields: ['revenue', 'orders', 'conversion_rate'],
    },
    {
      id: 'user-analytics',
      name: 'User Analytics',
      description: 'User behavior and engagement',
      type: 'users',
      icon: '👥',
      fields: ['active_users', 'new_signups', 'retention_rate'],
    },
    {
      id: 'product-performance',
      name: 'Product Performance',
      description: 'Top performing products',
      type: 'products',
      icon: '📦',
      fields: ['top_products', 'inventory', 'categories'],
    },
    {
      id: 'financial-overview',
      name: 'Financial Overview',
      description: 'Financial metrics and KPIs',
      type: 'financial',
      icon: '📊',
      fields: ['profit_loss', 'expenses', 'growth_rate'],
    },
  ];

  reports: Report[] = [
    {
      id: '1',
      name: 'Monthly Sales Report - December 2024',
      description: 'Comprehensive sales analysis for December',
      type: 'sales',
      lastGenerated: '2024-12-30',
      status: 'ready',
      size: '2.4 MB',
    },
    {
      id: '2',
      name: 'User Engagement Analytics',
      description: 'User behavior and engagement metrics',
      type: 'users',
      lastGenerated: '2024-12-29',
      status: 'ready',
      size: '1.8 MB',
    },
    {
      id: '3',
      name: 'Product Performance Q4 2024',
      description: 'Quarterly product performance analysis',
      type: 'products',
      lastGenerated: '2024-12-28',
      status: 'generating',
      size: '-',
    },
  ];

  constructor(private fb: FormBuilder) {
    this.createReportForm = this.fb.group({
      name: ['', Validators.required],
      description: [''],
      type: ['sales', Validators.required],
      startDate: ['', Validators.required],
      endDate: ['', Validators.required],
      format: ['pdf', Validators.required],
    });
  }

  ngOnInit() {
    // Set default date range (last 30 days)
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - 30);
    
    this.createReportForm.patchValue({
      startDate: startDate.toISOString().split('T')[0],
      endDate: endDate.toISOString().split('T')[0],
    });
  }

  generateQuickReport(template: ReportTemplate) {
    console.log('Generating quick report:', template.name);
    
    // Simulate report generation
    const newReport: Report = {
      id: Date.now().toString(),
      name: `${template.name} - ${new Date().toLocaleDateString()}`,
      description: template.description,
      type: template.type,
      lastGenerated: new Date().toISOString().split('T')[0],
      status: 'generating',
      size: '-',
    };
    
    this.reports.unshift(newReport);
    
    // Simulate completion after 3 seconds
    setTimeout(() => {
      newReport.status = 'ready';
      newReport.size = '1.2 MB';
    }, 3000);
  }

  createReport() {
    if (this.createReportForm.valid) {
      this.isGenerating = true;
      
      const formValue = this.createReportForm.value;
      const newReport: Report = {
        id: Date.now().toString(),
        name: formValue.name,
        description: formValue.description,
        type: formValue.type,
        lastGenerated: new Date().toISOString().split('T')[0],
        status: 'generating',
        size: '-',
      };
      
      this.reports.unshift(newReport);
      
      // Simulate report generation
      setTimeout(() => {
        newReport.status = 'ready';
        newReport.size = '2.1 MB';
        this.isGenerating = false;
        this.showCreateModal = false;
        this.createReportForm.reset();
      }, 4000);
    }
  }

  downloadReport(report: Report) {
    console.log('Downloading report:', report.name);
    // Simulate download
    alert(`Downloading ${report.name}...`);
  }

  viewReport(report: Report) {
    console.log('Viewing report:', report.name);
    // Navigate to report viewer or open in new tab
    alert(`Opening ${report.name} for viewing...`);
  }

  deleteReport(report: Report) {
    if (confirm(`Are you sure you want to delete "${report.name}"?`)) {
      this.reports = this.reports.filter(r => r.id !== report.id);
    }
  }

  getReportIcon(type: string): string {
    const icons: { [key: string]: string } = {
      sales: '💰',
      users: '👥',
      products: '📦',
      financial: '📊',
    };
    return icons[type] || '📄';
  }

  getStatusClass(status: string): string {
    switch (status) {
      case 'ready':
        return 'bg-green-100 text-green-800';
      case 'generating':
        return 'bg-yellow-100 text-yellow-800';
      case 'error':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  }
}