
import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class PurchaseReturnService {

  private apiUrl = 'https://localhost:7129/api';

  constructor(private http: HttpClient) {}

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token') || '';

    return new HttpHeaders({
      Authorization: `Bearer ${token}`
    });
  }

  getAllPurchases(): Observable<any> {
    return this.http.get<any>(
      `${this.apiUrl}/Purchases`,
      { headers: this.getHeaders() }
    );
  }

  getAllMedicines(): Observable<any> {
    return this.http.get<any>(
      `${this.apiUrl}/Medicines`,
      { headers: this.getHeaders() }
    );
  }

  getAllSuppliers(): Observable<any> {
    return this.http.get<any>(
      `${this.apiUrl}/Suppliers`,
      { headers: this.getHeaders() }
    );
  }

  getAllPurchaseReturns(): Observable<any> {
    return this.http.get<any>(
      `${this.apiUrl}/PurchaseReturns`,
      { headers: this.getHeaders() }
    );
  }

  addPurchaseReturn(purchaseReturn: any): Observable<any> {
    return this.http.post<any>(
      `${this.apiUrl}/PurchaseReturns`,
      purchaseReturn,
      { headers: this.getHeaders() }
    );
  }
}
