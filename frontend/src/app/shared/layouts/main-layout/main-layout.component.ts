import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive, RouterOutlet],
  templateUrl: './main-layout.component.html',
})
export class MainLayoutComponent {
  authService = inject(AuthService);

  menuItems = [
    { path: '/dashboard', label: 'Dashboard', icon: '📊', exact: true },
    { path: '/ideas', label: 'Ý tưởng', icon: '💡' },
    { path: '/categories', label: 'Danh mục', icon: '🏷️' },
  ];

  userInitial(): string {
    const user = this.authService.currentUser();
    if (!user) return '?';
    const name = user.fullName || user.email;
    return name.charAt(0).toUpperCase();
  }

  logout(): void {
    this.authService.logout();
  }
}