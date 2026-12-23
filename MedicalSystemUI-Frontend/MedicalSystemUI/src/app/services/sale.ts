import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class SaleService {

  private apiUrl = 'https://localhost:7129/api';

  constructor(private http: HttpClient) {}

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token') || '';

    return new HttpHeaders({
      Authorization: `Bearer ${token}`
    });
  }

  getAllMedicines(): Observable<any> {
    return this.http.get<any>(
      `${this.apiUrl}/Medicines`,
      { headers: this.getHeaders() }
    );
  }

  getAllSales(): Observable<any> {
    return this.http.get<any>(
      `${this.apiUrl}/Sales`,
      { headers: this.getHeaders() }
    );
  }

  addSale(sale: any): Observable<any> {
    return this.http.post<any>(
      `${this.apiUrl}/Sales`,
      sale,
      { headers: this.getHeaders() }
    );
  }
}