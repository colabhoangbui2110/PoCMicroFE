import { Component, OnInit, OnDestroy, Injectable } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { Subscription } from 'rxjs';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'app-root',
  template: `
    <div class="dashboard-app min-h-screen bg-gray-50">
      <!-- Navigation -->
      <nav class="bg-white shadow-sm border-b border-gray-200">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div class="flex justify-between h-16">
            <div class="flex items-center">
              <h1 class="text-xl font-semibold text-gray-900">Dashboard</h1>
            </div>
            <div class="flex items-center space-x-4">
              <button
                (click)="navigateToRoute('overview')"
                [class]="getNavClass('overview')"
              >
                Overview
              </button>
              <button
                (click)="navigateToRoute('analytics')"
                [class]="getNavClass('analytics')"
              >
                Analytics
              </button>
              <button
                (click)="navigateToRoute('reports')"
                [class]="getNavClass('reports')"
              >
                Reports
              </button>
            </div>
          </div>
        </div>
      </nav>

      <!-- Breadcrumb -->
      <div class="bg-white border-b border-gray-200">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div class="py-3">
            <nav class="flex" aria-label="Breadcrumb">
              <ol class="flex items-center space-x-2">
                <li>
                  <button
                    (click)="navigateToContainer()"
                    class="text-gray-500 hover:text-gray-700 text-sm"
                  >
                    Home
                  </button>
                </li>
                <li>
                  <span class="text-gray-400 text-sm">/</span>
                </li>
                <li>
                  <span class="text-gray-900 text-sm font-medium">{{ getBreadcrumbTitle() }}</span>
                </li>
              </ol>
            </nav>
          </div>
        </div>
      </div>

      <!-- Main Content -->
      <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <router-outlet></router-outlet>
      </main>
    </div>
  `,
  styles: [
    `
      .nav-button {
        @apply px-3 py-2 rounded-md text-sm font-medium transition-colors;
      }
      .nav-button-active {
        @apply bg-blue-100 text-blue-700;
      }
      .nav-button-inactive {
        @apply text-gray-500 hover:text-gray-700 hover:bg-gray-100;
      }
    `,
  ],
})
export class AppComponent implements OnInit, OnDestroy {
  currentRoute = '';
  private routerSubscription?: Subscription;

  constructor(private router: Router) {}

  ngOnInit() {
    // Subscribe to router events to track current route
    this.routerSubscription = this.router.events
      .pipe(filter((event): event is NavigationEnd => event instanceof NavigationEnd))
      .subscribe((event) => {
        const url = event.urlAfterRedirects;
        this.currentRoute = url.replace('/', '') || 'overview';
      });

    // Listen for global events
    this.setupEventListeners();
  }

  ngOnDestroy() {
    if (this.routerSubscription) {
      this.routerSubscription.unsubscribe();
    }
  }

  navigateToRoute(route: string) {
    this.router.navigate([route]);
  }

  navigateToContainer() {
    // Navigate back to container app
    if ((window as any).dashboardNavigate) {
      (window as any).dashboardNavigate('/');
    }
  }

  getNavClass(route: string): string {
    const baseClass = 'nav-button';
    return this.currentRoute === route
      ? `${baseClass} nav-button-active`
      : `${baseClass} nav-button-inactive`;
  }

  getBreadcrumbTitle(): string {
    switch (this.currentRoute) {
      case 'analytics':
        return 'Analytics';
      case 'reports':
        return 'Reports';
      default:
        return 'Dashboard Overview';
    }
  }

  private setupEventListeners() {
    // Listen for user updates
    if ((window as any).EventBus) {
      (window as any).EventBus.subscribe('user:signIn', (user: any) => {
        console.log('Dashboard: User signed in', user);
      });

      (window as any).EventBus.subscribe('user:signOut', () => {
        console.log('Dashboard: User signed out');
      });

      (window as any).EventBus.subscribe('cart:update', (cart: any) => {
        console.log('Dashboard: Cart updated', cart);
      });
    }
  }
}