import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';

import { getEmployeeStatusSeverity } from '../../domain/employee-status';
import { EmployeeListRow } from '../../models/employee-list-row.model';

@Component({
  selector: 'app-employee-table',
  imports: [RouterLink, TableModule, TagModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './employee-table.html',
})
export class EmployeeTableComponent {
  @Input() rows: EmployeeListRow[] = [];
  @Input() first = 0;
  @Output() pageChange = new EventEmitter<number>();

  protected readonly getStatusSeverity = getEmployeeStatusSeverity;
}
