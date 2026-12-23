import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class MedicineService {

  private apiUrl = 'https://localhost:7129/api/Medicines';

  constructor(private http: HttpClient) {}

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token') || '';

    return new HttpHeaders({
      Authorization: `Bearer ${token}`
    });
  }

  getAllMedicines(): Observable<any> {
    return this.http.get<any>(this.apiUrl, {
      headers: this.getHeaders()
    });
  }

  addMedicine(medicine: any): Observable<any> {
    return this.http.post<any>(this.apiUrl, medicine, {
      headers: this.getHeaders()
    });
  }

  updateMedicine(id: number, medicine: any): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/${id}`, medicine, {
      headers: this.getHeaders()
    });
  }

  deleteMedicine(id: number): Observable<any> {
    return this.http.delete<any>(`${this.apiUrl}/${id}`, {
      headers: this.getHeaders()
    });
  }

  searchMedicine(name: string): Observable<any> {
    return this.http.get<any>(
      `${this.apiUrl}/search?name=${encodeURIComponent(name)}`,
      { headers: this.getHeaders() }
    );
  }
}