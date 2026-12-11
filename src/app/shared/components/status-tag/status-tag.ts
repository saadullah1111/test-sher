import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-status-tag',
  templateUrl: './status-tag.html',
})
export class StatusTagComponent {
  @Input() status = '';

  get styleClass(): string {
    if (this.status === 'Active' || this.status === 'Completed') {
      return 'bg-emerald-100 text-emerald-800';
    }

    if (this.status === 'On Leave' || this.status === 'Pending') {
      return 'bg-amber-100 text-amber-800';
    }

    if (this.status === 'In Progress') {
      return 'bg-sky-100 text-sky-800';
    }

    return 'bg-slate-100 text-slate-700';
  }
}
