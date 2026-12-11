import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-loading-state',
  templateUrl: './loading-state.html',
})
export class LoadingStateComponent {
  @Input() message = 'Loading...';
}
