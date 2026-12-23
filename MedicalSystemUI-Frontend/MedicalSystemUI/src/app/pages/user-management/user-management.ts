
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-user-management',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './user-management.html',
  styleUrl: './user-management.css'
})
export class UserManagement {

  username: string = '';
  password: string = '';
  confirmPassword: string = '';
  role: string = 'User';

  message: string = '';
  errorMessage: string = '';
  isLoading: boolean = false;

  private apiUrl = 'https://localhost:7129/api/Auth/create-user';

  constructor(private http: HttpClient) {}

  createUser(): void {

    this.message = '';
    this.errorMessage = '';

    if (!this.username.trim() || !this.password || !this.confirmPassword) {
      this.errorMessage = 'Please fill all required fields';
      return;
    }

    if (this.password !== this.confirmPassword) {
      this.errorMessage = 'Password and Confirm Password do not match';
      return;
    }

    const token = localStorage.getItem('token');

    if (!token) {
      this.errorMessage = 'Please login again';
      return;
    }

    const headers = new HttpHeaders({
      Authorization: `Bearer ${token}`
    });

    const userData = {
      username: this.username,
      password: this.password,
      role: this.role
    };

    this.isLoading = true;

    this.http.post<any>(this.apiUrl, userData, { headers })
      .subscribe({

        next: (response) => {
          this.isLoading = false;
          this.message = 'User created successfully!';

          this.username = '';
          this.password = '';
          this.confirmPassword = '';
          this.role = 'User';
        },

       error: (error) => {
  this.isLoading = false;

  console.log('Status:', error.status);
  console.log('Error Details:', error.error);

  this.errorMessage =
    error.error?.message ||
    error.error?.title ||
    'Unable to create user';

  console.error('Create User Error:', error);
}

      });
  }
}
