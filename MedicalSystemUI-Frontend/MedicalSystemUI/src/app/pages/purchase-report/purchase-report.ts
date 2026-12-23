
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';

@Component({
  selector: 'app-purchase-report',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './purchase-report.html',
  styleUrl: './purchase-report.css'
})
export class PurchaseReportComponent implements OnInit {

  purchaseList: any[] = [];
  returnList: any[] = [];

  filteredPurchaseList: any[] = [];
  filteredReturnList: any[] = [];

  purchaseSearchText = '';
  returnSearchText = '';

  purchaseCurrentPage = 1;
  returnCurrentPage = 1;

  purchasePageSize = 5;
  returnPageSize = 5;

  fromDate = '';
  toDate = '';

  totalPurchaseQty = 0;
  totalPurchaseAmount = 0;
  totalReturnQty = 0;
  totalReturnAmount = 0;
  netQty = 0;
  netAmount = 0;

  isLoading = false;
  errorMessage = '';

  private apiUrl = 'https://localhost:7129/api/Reports/purchase';

  constructor(
    private http: HttpClient,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.setDefaultDates();
    this.loadPurchaseReport();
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

  loadPurchaseReport(): void {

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

    this.http.get<any>(this.apiUrl, { headers, params }).subscribe({

      next: (res) => {

        this.purchaseList = res?.items || [];
        this.returnList = res?.returnItems || [];

        this.totalPurchaseQty = res?.totalPurchaseQty || 0;
        this.totalPurchaseAmount = res?.totalPurchaseAmount || 0;

        this.totalReturnQty = res?.totalReturnQty || 0;
        this.totalReturnAmount = res?.totalReturnAmount || 0;

        this.netQty = res?.netQty || 0;
        this.netAmount = res?.netAmount || 0;

        this.applyPurchaseSearch();
        this.applyReturnSearch();

        this.isLoading = false;
        this.cdr.detectChanges();
      },

      error: (err: any) => {

        console.error('Purchase Report Error:', err);

        this.errorMessage =
          err.error?.message || 'Unable to load Purchase Report';

        this.purchaseList = [];
        this.returnList = [];
        this.filteredPurchaseList = [];
        this.filteredReturnList = [];

        this.isLoading = false;
        this.cdr.detectChanges();
      }

    });
  }

  onDateChange(): void {
    this.purchaseCurrentPage = 1;
    this.returnCurrentPage = 1;
    this.loadPurchaseReport();
  }

  refreshReport(): void {
    this.loadPurchaseReport();
  }

  // Purchase Search

  applyPurchaseSearch(): void {
    const search = this.purchaseSearchText.trim().toLowerCase();

    this.filteredPurchaseList = this.purchaseList.filter(item => {

      const searchableText = [
        item.id,
        item.date,
        item.medicine,
        item.supplier,
        item.qty,
        item.rate,
        item.amount
      ].join(' ').toLowerCase();

      return searchableText.includes(search);
    });

    this.purchaseCurrentPage = 1;
  }

  searchPurchases(): void {
    this.applyPurchaseSearch();
  }

  resetPurchaseSearch(): void {
    this.purchaseSearchText = '';
    this.applyPurchaseSearch();
  }

  get purchaseTotalPages(): number {
    return Math.ceil(this.filteredPurchaseList.length / this.purchasePageSize);
  }

  get paginatedPurchaseList(): any[] {
    const start = (this.purchaseCurrentPage - 1) * this.purchasePageSize;

    return this.filteredPurchaseList.slice(
      start,
      start + this.purchasePageSize
    );
  }

  get purchaseStartRecord(): number {
    if (this.filteredPurchaseList.length === 0) return 0;

    return (this.purchaseCurrentPage - 1) * this.purchasePageSize + 1;
  }

  get purchaseEndRecord(): number {
    return Math.min(
      this.purchaseCurrentPage * this.purchasePageSize,
      this.filteredPurchaseList.length
    );
  }

  get purchasePageNumbers(): number[] {
    return Array.from(
      { length: this.purchaseTotalPages },
      (_, index) => index + 1
    );
  }

  changePurchasePage(page: number): void {
    if (page >= 1 && page <= this.purchaseTotalPages) {
      this.purchaseCurrentPage = page;
    }
  }

  previousPurchasePage(): void {
    this.changePurchasePage(this.purchaseCurrentPage - 1);
  }

  nextPurchasePage(): void {
    this.changePurchasePage(this.purchaseCurrentPage + 1);
  }

  onPurchasePageSizeChange(size: number | string): void {
    this.purchasePageSize = Number(size);
    this.purchaseCurrentPage = 1;
  }

  // Purchase Return Search

  applyReturnSearch(): void {
    const search = this.returnSearchText.trim().toLowerCase();

    this.filteredReturnList = this.returnList.filter(item => {

      const searchableText = [
        item.id,
        item.refId,
        item.purchaseId,
        item.date,
        item.medicine,
        item.supplier,
        item.qty,
        item.rate,
        item.amount
      ].join(' ').toLowerCase();

      return searchableText.includes(search);
    });

    this.returnCurrentPage = 1;
  }

  searchReturns(): void {
    this.applyReturnSearch();
  }

  resetReturnSearch(): void {
    this.returnSearchText = '';
    this.applyReturnSearch();
  }

  get returnTotalPages(): number {
    return Math.ceil(this.filteredReturnList.length / this.returnPageSize);
  }

  get paginatedReturnList(): any[] {
    const start = (this.returnCurrentPage - 1) * this.returnPageSize;

    return this.filteredReturnList.slice(
      start,
      start + this.returnPageSize
    );
  }

  get returnStartRecord(): number {
    if (this.filteredReturnList.length === 0) return 0;

    return (this.returnCurrentPage - 1) * this.returnPageSize + 1;
  }

  get returnEndRecord(): number {
    return Math.min(
      this.returnCurrentPage * this.returnPageSize,
      this.filteredReturnList.length
    );
  }

  get returnPageNumbers(): number[] {
    return Array.from(
      { length: this.returnTotalPages },
      (_, index) => index + 1
    );
  }

  changeReturnPage(page: number): void {
    if (page >= 1 && page <= this.returnTotalPages) {
      this.returnCurrentPage = page;
    }
  }

  previousReturnPage(): void {
    this.changeReturnPage(this.returnCurrentPage - 1);
  }

  nextReturnPage(): void {
    this.changeReturnPage(this.returnCurrentPage + 1);
  }

  onReturnPageSizeChange(size: number | string): void {
    this.returnPageSize = Number(size);
    this.returnCurrentPage = 1;
  }

  printReport(): void {
    window.print();
  }
}
