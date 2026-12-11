import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { CardModule } from 'primeng/card';

@Component({
  selector: 'app-dashboard-metrics',
  imports: [CardModule, DecimalPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './dashboard-metrics.html',
})
export class DashboardMetricsComponent {
  @Input() totalEmployees = 0;
  @Input() activeEmployees = 0;
  @Input() averageScore: number | undefined;
}
