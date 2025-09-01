import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { DashboardOverviewComponent } from './components/dashboard-overview.component';
import { AnalyticsComponent } from './components/analytics.component';
import { ReportsComponent } from './components/reports.component';
import { MetricsCardComponent } from './components/metrics-card.component';
import { ChartComponent } from './components/chart.component';

@NgModule({
  declarations: [
    AppComponent,
    DashboardOverviewComponent,
    AnalyticsComponent,
    ReportsComponent,
    MetricsCardComponent,
    ChartComponent,
  ],
  imports: [
    BrowserModule,
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    AppRoutingModule,
  ],
  providers: [],
  bootstrap: [AppComponent],
})
export class AppModule {}