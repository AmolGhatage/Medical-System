
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../services/auth';

interface LoginResponse {
  token: string;
  role: string;
}

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class Login {

  username: string = '';
  password: string = '';
  errorMessage: string = '';
  isLoading: boolean = false;

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  login(): void {

    this.errorMessage = '';

    if (!this.username.trim() || !this.password) {
      this.errorMessage = 'Please enter Username and Password';
      return;
    }

    this.isLoading = true;

    this.authService.login(
      this.username,
      this.password
    ).subscribe({

      next: (response: LoginResponse) => {

        this.isLoading = false;

        if (!response.token || !response.role) {
          this.errorMessage = 'Invalid API response';
          return;
        }

        localStorage.setItem('token', response.token);
        localStorage.setItem('role', response.role);

        if (response.role === 'Admin') {
          this.router.navigate(['/admin-dashboard']);
        }
        else if (response.role === 'User') {
          this.router.navigate(['/user-dashboard']);
        }
        else {
          this.errorMessage = 'Invalid User Role';
        }
      },

      error: (error) => {

        this.isLoading = false;
        this.errorMessage = 'Invalid Username or Password';

        console.error('Login Error:', error);
      }
    });
  }
}
