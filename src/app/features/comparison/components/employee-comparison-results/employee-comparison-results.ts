import { DecimalPipe } from '@angular/common';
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

import { getLatestAttendance } from '../../../../core/domain/attendance-calculations';
import { getLatestPerformance } from '../../../../core/domain/performance-calculations';
import { getPerformanceChartData } from '../../../../core/domain/performance-chart-data';
import { EmployeeComparisonData } from '../../models/comparison.model';

interface ComparisonMetric {
  label: string;
  firstValue: number | undefined;
  secondValue: number | undefined;
  suffix: string;
  format: string;
  lowerIsBetter: boolean;
}

@Component({
  selector: 'app-employee-comparison-results',
  imports: [DecimalPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './employee-comparison-results.html',
})
export class EmployeeComparisonResultsComponent implements AfterViewInit, OnChanges, OnDestroy {
  @Input({ required: true }) first!: EmployeeComparisonData;
  @Input({ required: true }) second!: EmployeeComparisonData;
  @ViewChild('trendCanvas') private trendCanvas?: ElementRef<HTMLCanvasElement>;

  metrics: ComparisonMetric[] = [];
  months: string[] = [];
  private firstScores = new Map<string, number | null>();
  private secondScores = new Map<string, number | null>();
  private chart: Chart | undefined;
  private viewInitialized = false;

  ngOnChanges(): void {
    this.updateMetrics();
    this.updateTrend();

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

  getWinner(
    firstValue: number | undefined,
    secondValue: number | undefined,
    lowerIsBetter: boolean,
  ): 'first' | 'second' | undefined {
    if (firstValue === undefined || secondValue === undefined || firstValue === secondValue) {
      return undefined;
    }

    if (lowerIsBetter) {
      return firstValue < secondValue ? 'first' : 'second';
    }

    return firstValue > secondValue ? 'first' : 'second';
  }

  private updateMetrics(): void {
    const firstPerformance = getLatestPerformance(this.first.performances);
    const secondPerformance = getLatestPerformance(this.second.performances);
    const firstAttendance = getLatestAttendance(this.first.attendance);
    const secondAttendance = getLatestAttendance(this.second.attendance);

    this.metrics = [
      {
        label: 'Latest performance score',
        firstValue: this.validValue(firstPerformance?.score, 100),
        secondValue: this.validValue(secondPerformance?.score, 100),
        suffix: ' / 100',
        format: '1.0-2',
        lowerIsBetter: false,
      },
      {
        label: 'Attendance',
        firstValue: this.validValue(firstAttendance?.attendancePercentage, 100),
        secondValue: this.validValue(secondAttendance?.attendancePercentage, 100),
        suffix: '%',
        format: '1.0-2',
        lowerIsBetter: false,
      },
      {
        label: 'Tasks completed',
        firstValue: this.validValue(firstPerformance?.tasksCompleted),
        secondValue: this.validValue(secondPerformance?.tasksCompleted),
        suffix: '',
        format: '1.0-0',
        lowerIsBetter: false,
      },
      {
        label: 'Tasks pending',
        firstValue: this.validValue(firstPerformance?.tasksPending),
        secondValue: this.validValue(secondPerformance?.tasksPending),
        suffix: '',
        format: '1.0-0',
        lowerIsBetter: true,
      },
      {
        label: 'Late submissions',
        firstValue: this.validValue(firstPerformance?.lateSubmissions),
        secondValue: this.validValue(secondPerformance?.lateSubmissions),
        suffix: '',
        format: '1.0-0',
        lowerIsBetter: true,
      },
    ];
  }

  private updateTrend(): void {
    const firstData = getPerformanceChartData(this.first.performances);
    const secondData = getPerformanceChartData(this.second.performances);

    this.firstScores = this.toScoreMap(firstData.months, firstData.scores);
    this.secondScores = this.toScoreMap(secondData.months, secondData.scores);
    this.months = [...new Set([...firstData.months, ...secondData.months])].sort();
  }

  private toScoreMap(months: string[], scores: (number | null)[]): Map<string, number | null> {
    const scoreMap = new Map<string, number | null>();

    months.forEach((month, index) => {
      scoreMap.set(month, scores[index] ?? null);
    });

    return scoreMap;
  }

  private validValue(value: number | undefined, maximum?: number): number | undefined {
    if (value === undefined || !Number.isFinite(value) || value < 0) {
      return undefined;
    }

    if (maximum !== undefined && value > maximum) {
      return undefined;
    }

    return value;
  }

  private renderChart(): void {
    this.chart?.destroy();
    this.chart = undefined;

    if (!this.trendCanvas || !this.months.length) {
      return;
    }

    this.chart = new Chart(this.trendCanvas.nativeElement, {
      type: 'line',
      data: {
        labels: this.months,
        datasets: [
          {
            label: this.first.employee.name,
            data: this.months.map((month) => this.firstScores.get(month) ?? null),
            borderColor: '#1e65bd',
            backgroundColor: 'rgba(30, 101, 189, 0.1)',
            tension: 0.3,
            spanGaps: false,
          },
          {
            label: this.second.employee.name,
            data: this.months.map((month) => this.secondScores.get(month) ?? null),
            borderColor: '#e87534',
            backgroundColor: 'rgba(232, 117, 52, 0.1)',
            tension: 0.3,
            spanGaps: false,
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
      },
    });
  }
}
