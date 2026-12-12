import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { CardModule } from 'primeng/card';

import { DashboardTopPerformer } from '../../models/dashboard.model';

@Component({
  selector: 'app-dashboard-top-performers',
  imports: [CardModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './dashboard-top-performers.html',
})
export class DashboardTopPerformersComponent {
  @Input() performers: DashboardTopPerformer[] = [];
}
