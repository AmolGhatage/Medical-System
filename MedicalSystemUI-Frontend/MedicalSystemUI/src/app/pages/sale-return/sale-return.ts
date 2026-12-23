
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { SaleReturnService } from '../../services/sale-return';

@Component({
  selector: 'app-sale-return',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './sale-return.html',
  styleUrl: './sale-return.css'
})
export class SaleReturnComponent implements OnInit {

  sales: any[] = [];
  medicines: any[] = [];
  saleReturns: any[] = [];
  filteredSaleReturns: any[] = [];

  refId: number | null = null;
  qty: number = 1;

  searchText: string = '';

  isLoading: boolean = false;
  isDataLoading: boolean = false;

  message: string = '';
  errorMessage: string = '';

  // PAGINATION
  currentPage: number = 1;
  pageSize: number = 5;

  constructor(
    private saleReturnService: SaleReturnService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadPageData();
  }

  // PAGINATION GETTERS

  get totalPages(): number {
    return Math.ceil(this.filteredSaleReturns.length / this.pageSize);
  }

  get paginatedSaleReturns(): any[] {
    const startIndex = (this.currentPage - 1) * this.pageSize;

    return this.filteredSaleReturns.slice(
      startIndex,
      startIndex + this.pageSize
    );
  }

  get startRecord(): number {
    return this.filteredSaleReturns.length === 0
      ? 0
      : (this.currentPage - 1) * this.pageSize + 1;
  }

  get endRecord(): number {
    return Math.min(
      this.currentPage * this.pageSize,
      this.filteredSaleReturns.length
    );
  }

  get pageNumbers(): number[] {
    return Array.from(
      { length: this.totalPages },
      (_, index) => index + 1
    );
  }

  // LOAD PAGE DATA

  loadPageData(): void {

    this.isDataLoading = true;
    this.errorMessage = '';

    forkJoin({
      sales: this.saleReturnService.getAllSales(),
      medicines: this.saleReturnService.getAllMedicines(),
      saleReturns: this.saleReturnService.getAllSaleReturns()
    }).subscribe({

      next: (res: any) => {

        this.sales = res.sales || [];
        this.medicines = res.medicines || [];
        this.saleReturns = res.saleReturns || [];

        this.applySearch();

        this.isDataLoading = false;
        this.cdr.detectChanges();
      },

      error: (err: any) => {

        console.error('Sale Return Page Load Error:', err);

        this.errorMessage = 'Unable to load Sale Return Page data';
        this.isDataLoading = false;

        this.cdr.detectChanges();
      }
    });
  }

  // SEARCH SALE RETURNS

  searchSaleReturns(): void {
    this.currentPage = 1;
    this.applySearch();
  }

  applySearch(): void {

    const searchValue = this.searchText.trim().toLowerCase();

    if (!searchValue) {
      this.filteredSaleReturns = [...this.saleReturns];
    } else {

      this.filteredSaleReturns = this.saleReturns.filter(item => {

        const saleId = String(item.saleId ?? item.refId ?? '');
        const returnId = String(item.id ?? '');
        const qty = String(item.qty ?? '');
        const medicineName = this.getSaleMedicineName(
          Number(item.saleId ?? item.refId)
        );
        const date = String(item.date ?? '');

        return (
          returnId.toLowerCase().includes(searchValue) ||
          saleId.toLowerCase().includes(searchValue) ||
          qty.toLowerCase().includes(searchValue) ||
          medicineName.toLowerCase().includes(searchValue) ||
          date.toLowerCase().includes(searchValue)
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

  // CHANGE PAGE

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

  // MEDICINE AND SALE DETAILS

  getMedicineName(medicineId: number): string {

    const medicine = this.medicines.find(
      m => Number(m.id) === Number(medicineId)
    );

    return medicine ? medicine.name : 'Unknown';
  }

  getSale(id: number): any {

    return this.sales.find(
      s => Number(s.id) === Number(id)
    );
  }

  getSoldQty(saleId: number): number {

    const sale = this.getSale(saleId);

    return sale ? Number(sale.qty) : 0;
  }

  getAlreadyReturnedQty(saleId: number): number {

    return this.saleReturns
      .filter(r => Number(r.saleId) === Number(saleId))
      .reduce((total, r) => total + Number(r.qty), 0);
  }

  getRemainingQty(saleId: number): number {

    return this.getSoldQty(saleId) -
      this.getAlreadyReturnedQty(saleId);
  }

  getSaleMedicineName(saleId: number): string {

    const sale = this.getSale(saleId);

    return sale
      ? this.getMedicineName(sale.medicineId)
      : 'Unknown';
  }

  // SAVE SALE RETURN

  saveSaleReturn(): void {

    this.message = '';
    this.errorMessage = '';

    if (!this.refId) {
      this.errorMessage = 'Please select Sale';
      return;
    }

    if (this.qty <= 0) {
      this.errorMessage = 'Quantity must be greater than 0';
      return;
    }

    const remainingQty = this.getRemainingQty(this.refId);

    if (this.qty > remainingQty) {
      this.errorMessage =
        `Only ${remainingQty} quantity can be returned`;
      return;
    }

    const saleReturn = {
      refId: Number(this.refId),
      qty: Number(this.qty)
    };

    this.isLoading = true;

    this.saleReturnService.addSaleReturn(saleReturn).subscribe({

      next: (res: any) => {

        this.message =
          `Sale Return successful! ${res.medicine || ''} Stock: ${res.currentStock ?? ''}`;

        this.refId = null;
        this.qty = 1;

        this.isLoading = false;

        this.loadPageData();
        this.cdr.detectChanges();
      },

      error: (err: any) => {

        console.error('Sale Return Save Error:', err);

        this.errorMessage =
          typeof err.error === 'string'
            ? err.error
            : err.error?.message || 'Sale Return failed';

        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

}
