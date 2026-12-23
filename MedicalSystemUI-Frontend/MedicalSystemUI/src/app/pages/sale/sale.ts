
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { SaleService } from '../../services/sale';

@Component({
  selector: 'app-sale',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './sale.html',
  styleUrl: './sale.css'
})
export class SaleComponent implements OnInit {

  medicines: any[] = [];
  sales: any[] = [];
  filteredSales: any[] = [];

  medicineId: number | null = null;
  qty: number = 1;
  rate: number = 0;
  totalAmount: number = 0;

  searchText: string = '';

  isLoading: boolean = false;
  isDataLoading: boolean = false;

  message: string = '';
  errorMessage: string = '';

  // PAGINATION
  currentPage: number = 1;
  pageSize: number = 5;

  constructor(
    private saleService: SaleService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadPageData();
  }

  // PAGINATION GETTERS

  get totalPages(): number {
    return Math.ceil(this.filteredSales.length / this.pageSize);
  }

  get paginatedSales(): any[] {
    const startIndex = (this.currentPage - 1) * this.pageSize;

    return this.filteredSales.slice(
      startIndex,
      startIndex + this.pageSize
    );
  }

  get startRecord(): number {
    return this.filteredSales.length === 0
      ? 0
      : (this.currentPage - 1) * this.pageSize + 1;
  }

  get endRecord(): number {
    return Math.min(
      this.currentPage * this.pageSize,
      this.filteredSales.length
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
      medicines: this.saleService.getAllMedicines(),
      sales: this.saleService.getAllSales()
    }).subscribe({

      next: (res: any) => {

        this.medicines = res.medicines || [];
        this.sales = res.sales || [];

        this.applySearch();

        this.isDataLoading = false;
        this.cdr.detectChanges();
      },

      error: (err) => {

        console.error('Sale Page Load Error:', err);

        this.errorMessage = 'Unable to load Sale Page data';
        this.isDataLoading = false;

        this.cdr.detectChanges();
      }
    });
  }

  // SEARCH SALES

  searchSales(): void {
    this.currentPage = 1;
    this.applySearch();
  }

  applySearch(): void {

    const searchValue = this.searchText.trim().toLowerCase();

    if (!searchValue) {
      this.filteredSales = [...this.sales];
    } else {

      this.filteredSales = this.sales.filter(item => {

        const medicineName =
          item.medicine?.name ||
          item.medicineName ||
          this.getMedicineName(item.medicineId);

        const saleId = String(item.id || '');
        const qty = String(item.qty || '');
        const rate = String(item.rate || '');
        const amount = String(item.amount || item.totalAmount || '');
        const soldBy = String(item.soldBy || '');
        const date = String(item.date || '');

        return (
          medicineName.toLowerCase().includes(searchValue) ||
          saleId.toLowerCase().includes(searchValue) ||
          qty.toLowerCase().includes(searchValue) ||
          rate.toLowerCase().includes(searchValue) ||
          amount.toLowerCase().includes(searchValue) ||
          soldBy.toLowerCase().includes(searchValue) ||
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

  // MEDICINE CHANGE

  onMedicineChange(): void {

    const medicine = this.medicines.find(
      m => Number(m.id) === Number(this.medicineId)
    );

    if (medicine) {
      this.rate = Number(medicine.rate);
      this.calculateTotal();
    } else {
      this.rate = 0;
      this.totalAmount = 0;
    }
  }

  calculateTotal(): void {
    this.totalAmount = Number(this.qty) * Number(this.rate);
  }

  // GET MEDICINE NAME

  getMedicineName(medicineId: number): string {

    const medicine = this.medicines.find(
      m => Number(m.id) === Number(medicineId)
    );

    return medicine ? medicine.name : 'Unknown';
  }

  // SAVE SALE

  saveSale(): void {

    this.message = '';
    this.errorMessage = '';

    if (!this.medicineId) {
      this.errorMessage = 'Please select Medicine';
      return;
    }

    if (this.qty <= 0) {
      this.errorMessage = 'Quantity must be greater than 0';
      return;
    }

    const sale = {
      medicineId: Number(this.medicineId),
      qty: Number(this.qty)
    };

    this.isLoading = true;

    this.saleService.addSale(sale).subscribe({

      next: (res: any) => {

        this.message =
          `Sale successful! ${res.medicine || ''} Stock: ${res.currentStock ?? ''}`;

        this.medicineId = null;
        this.qty = 1;
        this.rate = 0;
        this.totalAmount = 0;

        this.isLoading = false;

        this.loadPageData();
        this.cdr.detectChanges();
      },

      error: (err) => {

        console.error('Sale Save Error:', err);

        this.errorMessage =
          typeof err.error === 'string'
            ? err.error
            : err.error?.message || 'Sale failed';

        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

}
