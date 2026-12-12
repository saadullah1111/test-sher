import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { CardModule } from 'primeng/card';
import { ProgressBarModule } from 'primeng/progressbar';

import { DashboardDepartmentSummary } from '../../models/dashboard.model';

@Component({
  selector: 'app-dashboard-departments',
  imports: [CardModule, ProgressBarModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './dashboard-departments.html',
})
export class DashboardDepartmentsComponent {
  @Input() departments: DashboardDepartmentSummary[] = [];
}
