import { Component, EventEmitter, Input, Output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';

import { EmployeeStatus } from '../../../../core/models/employee.model';
import { EmployeeListRow } from '../../models/employee-list-row.model';

@Component({
  selector: 'app-employee-table',
  imports: [RouterLink, TableModule, TagModule],
  templateUrl: './employee-table.html',
})
export class EmployeeTableComponent {
  @Input() rows: EmployeeListRow[] = [];
  @Input() first = 0;
  @Output() pageChange = new EventEmitter<number>();

  getStatusSeverity(status: EmployeeStatus): 'success' | 'warn' | 'secondary' {
    if (status === 'Active') {
      return 'success';
    }

    return status === 'On Leave' ? 'warn' : 'secondary';
  }
}
