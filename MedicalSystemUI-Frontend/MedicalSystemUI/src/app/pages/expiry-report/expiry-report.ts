
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { HttpClient, HttpHeaders } from '@angular/common/http';

@Component({
  selector: 'app-expiry-report',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './expiry-report.html',
  styleUrl: './expiry-report.css'
})
export class ExpiryReportComponent implements OnInit {

  expiryList: any[] = [];
  filteredExpiryList: any[] = [];

  days: number = 90;

  searchText: string = '';

  currentPage: number = 1;
  pageSize: number = 5;

  isLoading = false;
  errorMessage = '';

  private apiUrl = 'https://localhost:7129/api/Reports/expiry';

  constructor(
    private http: HttpClient,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadExpiryReport();
  }

  loadExpiryReport(): void {

    this.isLoading = true;
    this.errorMessage = '';

    const token = localStorage.getItem('token') || '';

    const headers = new HttpHeaders({
      Authorization: `Bearer ${token}`
    });

    this.http.get<any[]>(
      `${this.apiUrl}?days=${this.days}`,
      { headers }
    ).subscribe({

      next: (res) => {

        this.expiryList = res || [];

        this.applySearch();

        this.isLoading = false;
        this.cdr.detectChanges();
      },

      error: (err: any) => {

        console.error('Expiry Report Error:', err);

        this.errorMessage =
          err.error?.message || 'Unable to load Expiry Report';

        this.expiryList = [];
        this.filteredExpiryList = [];

        this.isLoading = false;
        this.cdr.detectChanges();
      }

    });
  }

  onDaysChange(value: string): void {
    this.days = Number(value);
    this.currentPage = 1;
    this.loadExpiryReport();
  }

  applySearch(): void {

    const search = this.searchText.trim().toLowerCase();

    this.filteredExpiryList = this.expiryList.filter((item: any) => {

      const status = this.getExpiryStatus(item.expiry);

      return (
        String(item.name || '').toLowerCase().includes(search) ||
        String(item.batch || '').toLowerCase().includes(search) ||
        String(item.expiry || '').toLowerCase().includes(search) ||
        status.toLowerCase().includes(search)
      );

    });

    this.currentPage = 1;
  }

  searchExpiry(): void {
    this.applySearch();
  }

  resetSearch(): void {
    this.searchText = '';
    this.applySearch();
  }

  get totalPages(): number {
    return Math.ceil(this.filteredExpiryList.length / this.pageSize);
  }

  get paginatedExpiryList(): any[] {

    const startIndex = (this.currentPage - 1) * this.pageSize;

    return this.filteredExpiryList.slice(
      startIndex,
      startIndex + this.pageSize
    );
  }

  get startRecord(): number {
    return this.filteredExpiryList.length === 0
      ? 0
      : (this.currentPage - 1) * this.pageSize + 1;
  }

  get endRecord(): number {
    return Math.min(
      this.currentPage * this.pageSize,
      this.filteredExpiryList.length
    );
  }

  get pageNumbers(): number[] {
    return Array.from(
      { length: this.totalPages },
      (_, index) => index + 1
    );
  }

  changePage(page: number): void {

    if (page < 1 || page > this.totalPages) {
      return;
    }

    this.currentPage = page;
  }

  previousPage(): void {
    this.changePage(this.currentPage - 1);
  }

  nextPage(): void {
    this.changePage(this.currentPage + 1);
  }

  onPageSizeChange(value: string): void {
    this.pageSize = Number(value);
    this.currentPage = 1;
  }

  printReport(): void {
    window.print();
  }

  getExpiryStatus(expiryDate: string): string {

    const expiry = new Date(expiryDate);
    const today = new Date();

    expiry.setHours(0, 0, 0, 0);
    today.setHours(0, 0, 0, 0);

    if (expiry < today) {
      return 'Expired';
    }

    return 'Expiring Soon';
  }

}
