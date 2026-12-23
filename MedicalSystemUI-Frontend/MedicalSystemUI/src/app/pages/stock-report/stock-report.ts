
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { HttpClient, HttpHeaders } from '@angular/common/http';

@Component({
  selector: 'app-stock-report',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './stock-report.html',
  styleUrl: './stock-report.css'
})
export class StockReportComponent implements OnInit {

  stockList: any[] = [];
  filteredStockList: any[] = [];

  searchText = '';

  isLoading = false;
  errorMessage = '';

  // PAGINATION
  currentPage = 1;
  pageSize = 5;

  private apiUrl = 'https://localhost:7129/api/Reports/stock';

  constructor(
    private http: HttpClient,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadStockReport();
  }

  // PAGINATION GETTERS

  get totalPages(): number {
    return Math.ceil(this.filteredStockList.length / this.pageSize);
  }

  get paginatedStockList(): any[] {
    const startIndex = (this.currentPage - 1) * this.pageSize;

    return this.filteredStockList.slice(
      startIndex,
      startIndex + this.pageSize
    );
  }

  get startRecord(): number {
    return this.filteredStockList.length === 0
      ? 0
      : (this.currentPage - 1) * this.pageSize + 1;
  }

  get endRecord(): number {
    return Math.min(
      this.currentPage * this.pageSize,
      this.filteredStockList.length
    );
  }

  get pageNumbers(): number[] {
    return Array.from(
      { length: this.totalPages },
      (_, index) => index + 1
    );
  }

  // LOAD STOCK REPORT

  loadStockReport(): void {

    this.isLoading = true;
    this.errorMessage = '';

    const token = localStorage.getItem('token') || '';

    const headers = new HttpHeaders({
      Authorization: `Bearer ${token}`
    });

    this.http.get<any[]>(this.apiUrl, { headers }).subscribe({

      next: (res) => {

        this.stockList = res || [];
        this.applySearch();

        this.isLoading = false;
        this.cdr.detectChanges();
      },

      error: (err: any) => {

        console.error('Stock Report Load Error:', err);

        this.errorMessage =
          err.error?.message || 'Unable to load Stock Report';

        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  // SEARCH STOCK

  searchStock(): void {
    this.currentPage = 1;
    this.applySearch();
  }

  applySearch(): void {

    const searchValue = this.searchText.trim().toLowerCase();

    if (!searchValue) {

      this.filteredStockList = [...this.stockList];

    } else {

      this.filteredStockList = this.stockList.filter(item => {

        const medicineName = String(
          item.medicineName ?? item.medicine ?? item.name ?? ''
        );

        const batch = String(item.batch ?? '');
        const expiry = String(item.expiry ?? '');
        const purchaseQty = String(item.purchaseQty ?? '');
        const saleQty = String(item.saleQty ?? '');
        const saleReturnQty = String(item.saleReturnQty ?? '');
        const purchaseReturnQty = String(item.purchaseReturnQty ?? '');
        const currentStock = String(item.currentStock ?? '');

        return (
          medicineName.toLowerCase().includes(searchValue) ||
          batch.toLowerCase().includes(searchValue) ||
          expiry.toLowerCase().includes(searchValue) ||
          purchaseQty.includes(searchValue) ||
          saleQty.includes(searchValue) ||
          saleReturnQty.includes(searchValue) ||
          purchaseReturnQty.includes(searchValue) ||
          currentStock.includes(searchValue)
        );
      });
    }

    this.currentPage = 1;
  }

  resetSearch(): void {
    this.searchText = '';
    this.currentPage = 1;
    this.applySearch();
  }

  // PAGE NAVIGATION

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

  onPageSizeChange(): void {
    this.currentPage = 1;
  }

  // PRINT REPORT

  printReport(): void {
    window.print();
  }
}
