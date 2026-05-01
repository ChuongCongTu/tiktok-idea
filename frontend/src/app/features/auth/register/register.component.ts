import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <h2 class="text-2xl font-bold text-center mb-6">Đăng ký tài khoản</h2>

    <form [formGroup]="form" (ngSubmit)="onSubmit()" class="space-y-4">
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-1">
          Họ và tên
        </label>
        <input
          type="text"
          formControlName="fullName"
          placeholder="Nguyễn Văn A"
          class="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500"
        />
      </div>

      <div>
        <label class="block text-sm font-medium text-gray-700 mb-1">
          Email *
        </label>
        <input
          type="email"
          formControlName="email"
          placeholder="email@example.com"
          class="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500"
        />
        @if (form.get('email')?.touched && form.get('email')?.invalid) {
          <p class="text-red-500 text-sm mt-1">
            @if (form.get('email')?.errors?.['required']) {
              Email là bắt buộc
            } @else if (form.get('email')?.errors?.['email']) {
              Email không hợp lệ
            }
          </p>
        }
      </div>

      <div>
        <label class="block text-sm font-medium text-gray-700 mb-1">
          Mật khẩu *
        </label>
        <input
          type="password"
          formControlName="password"
          placeholder="Ít nhất 6 ký tự"
          class="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500"
        />
        @if (form.get('password')?.touched && form.get('password')?.invalid) {
          <p class="text-red-500 text-sm mt-1">
            @if (form.get('password')?.errors?.['required']) {
              Mật khẩu là bắt buộc
            } @else if (form.get('password')?.errors?.['minlength']) {
              Mật khẩu phải ít nhất 6 ký tự
            }
          </p>
        }
      </div>

      @if (errorMessage()) {
        <div class="bg-red-50 border border-red-200 text-red-700 px-4 py-2 rounded-lg text-sm">
          {{ errorMessage() }}
        </div>
      }

      <button
        type="submit"
        [disabled]="form.invalid || loading()"
        class="w-full bg-pink-600 hover:bg-pink-700 disabled:bg-gray-300 text-white py-2 rounded-lg font-medium transition"
      >
        {{ loading() ? 'Đang xử lý...' : 'Đăng ký' }}
      </button>
    </form>

    <p class="text-center text-sm text-gray-600 mt-6">
      Đã có tài khoản?
      <a routerLink="/login" class="text-pink-600 hover:underline font-medium">
        Đăng nhập
      </a>
    </p>
  `,
})
export class RegisterComponent {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);

  loading = signal(false);
  errorMessage = signal('');

  form: FormGroup = this.fb.group({
    fullName: [''],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    this.errorMessage.set('');

    this.authService.register(this.form.value).subscribe({
      next: () => {
        this.router.navigate(['/dashboard']);
      },
      error: (err) => {
        this.errorMessage.set(err.displayMessage || 'Đăng ký thất bại');
        this.loading.set(false);
      },
    });
  }
}