import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private apiUrl = 'https://localhost:7129/api/Auth';

  constructor(private http: HttpClient) {}

  login(username: string, password: string): Observable<any> {

    const loginData = {
      username: username,
      password: password
    };

    return this.http.post<any>(
      `${this.apiUrl}/login`,
      loginData
    );
  }
}
