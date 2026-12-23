
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';

@Component({
  selector: 'app-sale-report',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './sale-report.html',
  styleUrl: './sale-report.css'
})
export class SaleReportComponent implements OnInit {

  saleList: any[] = [];
  filteredSaleList: any[] = [];

  fromDate = '';
  toDate = '';

  totalQty = 0;
  totalAmount = 0;

  searchText = '';

  currentPage = 1;
  pageSize = 5;

  isLoading = false;
  errorMessage = '';

  private apiUrl = 'https://localhost:7129/api/Reports/sale';

  constructor(
    private http: HttpClient,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.setDefaultDates();
    this.loadSaleReport();
  }

  setDefaultDates(): void {
    const today = new Date();
    const lastMonth = new Date();

    lastMonth.setDate(today.getDate() - 30);

    this.fromDate = this.formatDate(lastMonth);
    this.toDate = this.formatDate(today);
  }

  formatDate(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
  }

  loadSaleReport(): void {

    if (!this.fromDate || !this.toDate) {
      this.errorMessage = 'Please select From Date and To Date';
      return;
    }

    if (this.fromDate > this.toDate) {
      this.errorMessage = 'From Date cannot be greater than To Date';
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    const token = localStorage.getItem('token') || '';

    const headers = new HttpHeaders({
      Authorization: `Bearer ${token}`
    });

    const params = new HttpParams()
      .set('from', this.fromDate)
      .set('to', this.toDate);

    this.http.get<any>(this.apiUrl, {
      headers,
      params
    }).subscribe({

      next: (res) => {

        this.saleList = res?.items || [];
        this.totalQty = res?.totalQty || 0;
        this.totalAmount = res?.totalAmount || 0;

        this.applySearch();

        this.isLoading = false;
        this.cdr.detectChanges();
      },

      error: (err: any) => {

        console.error('Sale Report Error:', err);

        this.errorMessage =
          err.error?.message || 'Unable to load Sale Report';

        this.saleList = [];
        this.filteredSaleList = [];

        this.isLoading = false;
        this.cdr.detectChanges();
      }

    });
  }

  onDateChange(): void {
    this.currentPage = 1;
    this.loadSaleReport();
  }

  refreshReport(): void {
    this.loadSaleReport();
  }

  applySearch(): void {

    const search = this.searchText.trim().toLowerCase();

    this.filteredSaleList = this.saleList.filter((item: any) => {

      return (
        String(item.id ?? '').toLowerCase().includes(search) ||
        String(item.medicine || '').toLowerCase().includes(search) ||
        String(item.qty ?? '').toLowerCase().includes(search) ||
        String(item.rate ?? '').toLowerCase().includes(search) ||
        String(item.amount ?? '').toLowerCase().includes(search) ||
        String(item.soldBy || '').toLowerCase().includes(search) ||
        String(item.date || '').toLowerCase().includes(search)
      );

    });

    this.currentPage = 1;
  }

  searchSales(): void {
    this.applySearch();
  }

  resetSearch(): void {
    this.searchText = '';
    this.applySearch();
  }

  get totalPages(): number {
    return Math.ceil(this.filteredSaleList.length / this.pageSize);
  }

  get paginatedSaleList(): any[] {

    const startIndex = (this.currentPage - 1) * this.pageSize;

    return this.filteredSaleList.slice(
      startIndex,
      startIndex + this.pageSize
    );
  }

  get startRecord(): number {
    return this.filteredSaleList.length === 0
      ? 0
      : (this.currentPage - 1) * this.pageSize + 1;
  }

  get endRecord(): number {
    return Math.min(
      this.currentPage * this.pageSize,
      this.filteredSaleList.length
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

}
