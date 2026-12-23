
import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class SaleReturnService {

  private apiUrl = 'https://localhost:7129/api';

  constructor(private http: HttpClient) {}

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token') || '';

    return new HttpHeaders({
      Authorization: `Bearer ${token}`
    });
  }

  getAllSales(): Observable<any> {
    return this.http.get<any>(
      `${this.apiUrl}/Sales`,
      { headers: this.getHeaders() }
    );
  }

  getAllMedicines(): Observable<any> {
    return this.http.get<any>(
      `${this.apiUrl}/Medicines`,
      { headers: this.getHeaders() }
    );
  }

  getAllSaleReturns(): Observable<any> {
    return this.http.get<any>(
      `${this.apiUrl}/SaleReturns`,
      { headers: this.getHeaders() }
    );
  }

  addSaleReturn(saleReturn: any): Observable<any> {
    return this.http.post<any>(
      `${this.apiUrl}/SaleReturns`,
      saleReturn,
      { headers: this.getHeaders() }
    );
  }
}
