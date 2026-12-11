import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-empty-state',
  templateUrl: './empty-state.html',
})
export class EmptyStateComponent {
  @Input() title = 'No records found';
  @Input() message = 'There is no data to display.';
}
