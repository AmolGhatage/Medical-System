
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { HttpClient, HttpHeaders } from '@angular/common/http';

@Component({
  selector: 'app-low-stock-report',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './low-stock-report.html',
  styleUrl: './low-stock-report.css'
})
export class LowStockReportComponent implements OnInit {

  stockList: any[] = [];
  filteredLowStockList: any[] = [];

  limit: number = 10;

  searchText: string = '';

  currentPage: number = 1;
  pageSize: number = 5;

  isLoading = false;
  errorMessage = '';

  private apiUrl = 'https://localhost:7129/api/Reports/low-stock';

  constructor(
    private http: HttpClient,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadLowStockReport();
  }

  loadLowStockReport(): void {

    this.isLoading = true;
    this.errorMessage = '';

    const token = localStorage.getItem('token') || '';

    const headers = new HttpHeaders({
      Authorization: `Bearer ${token}`
    });

    this.http.get<any[]>(
      `${this.apiUrl}?limit=${this.limit}`,
      { headers }
    ).subscribe({

      next: (res) => {

        this.stockList = res || [];

        this.applySearch();

        this.isLoading = false;
        this.cdr.detectChanges();
      },

      error: (err: any) => {

        console.error('Low Stock Report Error:', err);

        this.errorMessage =
          err.error?.message || 'Unable to load Low Stock Report';

        this.stockList = [];
        this.filteredLowStockList = [];

        this.isLoading = false;
        this.cdr.detectChanges();
      }

    });
  }

  onLimitChange(value: string): void {
    this.limit = Number(value);
    this.currentPage = 1;
    this.loadLowStockReport();
  }

  applySearch(): void {

    const search = this.searchText.trim().toLowerCase();

    this.filteredLowStockList = this.stockList.filter((item: any) => {

      const status = this.getStockStatus(item.currentStock);

      return (
        String(item.name || '').toLowerCase().includes(search) ||
        String(item.batch || '').toLowerCase().includes(search) ||
        String(item.expiry || '').toLowerCase().includes(search) ||
        String(item.currentStock ?? '').toLowerCase().includes(search) ||
        status.toLowerCase().includes(search)
      );

    });

    this.currentPage = 1;
  }

  searchLowStock(): void {
    this.applySearch();
  }

  resetSearch(): void {
    this.searchText = '';
    this.applySearch();
  }

  get totalPages(): number {
    return Math.ceil(this.filteredLowStockList.length / this.pageSize);
  }

  get paginatedLowStockList(): any[] {

    const startIndex = (this.currentPage - 1) * this.pageSize;

    return this.filteredLowStockList.slice(
      startIndex,
      startIndex + this.pageSize
    );
  }

  get startRecord(): number {
    return this.filteredLowStockList.length === 0
      ? 0
      : (this.currentPage - 1) * this.pageSize + 1;
  }

  get endRecord(): number {
    return Math.min(
      this.currentPage * this.pageSize,
      this.filteredLowStockList.length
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

  getStockStatus(stock: number): string {
    return stock <= 0 ? 'Out of Stock' : 'Low Stock';
  }

}
