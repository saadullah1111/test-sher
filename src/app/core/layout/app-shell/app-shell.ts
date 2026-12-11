import { Component } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { DrawerModule } from 'primeng/drawer';

@Component({
  selector: 'app-shell',
  imports: [ButtonModule, DrawerModule, RouterLink, RouterLinkActive, RouterOutlet],
  templateUrl: './app-shell.html',
  styleUrl: './app-shell.css',
})
export class AppShellComponent {
  sidebarOpen = false;

  constructor(private readonly router: Router) {}

  get screenTitle(): string {
    const url = this.router.url.split(/[?#]/, 1)[0];

    if (url.startsWith('/employees/')) {
      return 'Employee Report';
    }

    if (url.startsWith('/employees')) {
      return 'Employees';
    }

    return url.startsWith('/comparison') ? 'Comparison' : 'Dashboard';
  }

  openSidebar(): void {
    this.sidebarOpen = true;
  }

  closeSidebar(): void {
    this.sidebarOpen = false;
  }
}
