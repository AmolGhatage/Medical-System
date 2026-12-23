import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class PurchaseService {

  private apiUrl = 'https://localhost:7129/api';

  constructor(private http: HttpClient) {}

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token') || '';

    return new HttpHeaders({
      Authorization: `Bearer ${token}`
    });
  }

  // Get All Suppliers
  getAllSuppliers(): Observable<any> {
    return this.http.get<any>(
      `${this.apiUrl}/Suppliers`,
      { headers: this.getHeaders() }
    );
  }

  // Get All Medicines
  getAllMedicines(): Observable<any> {
    return this.http.get<any>(
      `${this.apiUrl}/Medicines`,
      { headers: this.getHeaders() }
    );
  }

  // Get All Purchases
  getAllPurchases(): Observable<any> {
    return this.http.get<any>(
      `${this.apiUrl}/Purchases`,
      { headers: this.getHeaders() }
    );
  }

  // Add Purchase
  addPurchase(purchase: any): Observable<any> {
    return this.http.post<any>(
      `${this.apiUrl}/Purchases`,
      purchase,
      { headers: this.getHeaders() }
    );
  }

}