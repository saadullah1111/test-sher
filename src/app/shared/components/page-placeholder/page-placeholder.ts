import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-page-placeholder',
  templateUrl: './page-placeholder.html',
})
export class PagePlaceholderComponent {
  @Input() title = '';
  @Input() description = '';
}
