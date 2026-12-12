import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  Input,
  OnChanges,
  OnDestroy,
  ViewChild,
} from '@angular/core';
import Chart from 'chart.js/auto';

import {
  getPerformanceChartData,
  PerformanceChartData,
} from '../../../../core/domain/performance-chart-data';
import { Performance } from '../../../../core/models/performance.model';

@Component({
  selector: 'app-employee-performance-chart',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './employee-performance-chart.html',
})
export class EmployeePerformanceChartComponent implements AfterViewInit, OnChanges, OnDestroy {
  @Input() performances: Performance[] = [];
  @ViewChild('chartCanvas') private chartCanvas?: ElementRef<HTMLCanvasElement>;

  chartData: PerformanceChartData = { months: [], scores: [] };

  private chart: Chart | undefined;
  private viewInitialized = false;

  ngOnChanges(): void {
    this.chartData = getPerformanceChartData(this.performances);

    if (this.viewInitialized) {
      this.renderChart();
    }
  }

  ngAfterViewInit(): void {
    this.viewInitialized = true;
    this.renderChart();
  }

  ngOnDestroy(): void {
    this.chart?.destroy();
  }

  private renderChart(): void {
    this.chart?.destroy();
    this.chart = undefined;

    if (!this.chartData.months.length || !this.chartCanvas) {
      return;
    }

    this.chart = new Chart(this.chartCanvas.nativeElement, {
      type: 'line',
      data: {
        labels: this.chartData.months,
        datasets: [
          {
            label: 'Performance score',
            data: this.chartData.scores,
            borderColor: '#1e65bd',
            backgroundColor: 'rgba(30, 101, 189, 0.12)',
            fill: true,
            tension: 0.3,
            spanGaps: false,
            pointRadius: 4,
            pointHoverRadius: 6,
          },
        ],
      },
      options: {
        font: {
          family: 'Outfit',
        },
        responsive: true,
        maintainAspectRatio: false,
        interaction: {
          intersect: false,
          mode: 'index',
        },
        scales: {
          y: {
            min: 0,
            max: 100,
            ticks: {
              stepSize: 20,
            },
          },
        },
        plugins: {
          legend: {
            display: false,
          },
        },
      },
    });
  }
}
