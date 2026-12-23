
import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class SupplierService {

  private apiUrl = 'https://localhost:7129/api/Suppliers';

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
      this.apiUrl,
      { headers: this.getHeaders() }
    );
  }

  // Add Supplier
  addSupplier(supplier: any): Observable<any> {
    return this.http.post<any>(
      this.apiUrl,
      supplier,
      { headers: this.getHeaders() }
    );
  }
}
