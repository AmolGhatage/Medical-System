
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { PurchaseService } from '../../services/purchase';

@Component({
  selector: 'app-purchase',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './purchase.html',
  styleUrl: './purchase.css'
})
export class PurchaseComponent implements OnInit {

  suppliers: any[] = [];
  medicines: any[] = [];
  purchases: any[] = [];
  filteredPurchases: any[] = [];

  supplierId: number | null = null;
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
    private purchaseService: PurchaseService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadPageData();
  }

  // PAGINATION GETTERS
  get totalPages(): number {
    return Math.ceil(this.filteredPurchases.length / this.pageSize);
  }

  get paginatedPurchases(): any[] {
    const startIndex = (this.currentPage - 1) * this.pageSize;

    return this.filteredPurchases.slice(
      startIndex,
      startIndex + this.pageSize
    );
  }

  get startRecord(): number {
    return this.filteredPurchases.length === 0
      ? 0
      : (this.currentPage - 1) * this.pageSize + 1;
  }

  get endRecord(): number {
    return Math.min(
      this.currentPage * this.pageSize,
      this.filteredPurchases.length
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
      suppliers: this.purchaseService.getAllSuppliers(),
      medicines: this.purchaseService.getAllMedicines(),
      purchases: this.purchaseService.getAllPurchases()
    }).subscribe({

      next: (res: any) => {

        this.suppliers = res.suppliers || [];
        this.medicines = res.medicines || [];
        this.purchases = res.purchases || [];

        this.applySearch();

        this.isDataLoading = false;

        console.log('Suppliers:', this.suppliers);
        console.log('Medicines:', this.medicines);
        console.log('Purchases:', this.purchases);

        this.cdr.detectChanges();
      },

      error: (err) => {

        console.error('Purchase Page Load Error:', err);

        this.errorMessage = 'Unable to load Purchase Page data';
        this.isDataLoading = false;

        this.cdr.detectChanges();
      }

    });
  }

  // GET SUPPLIER NAME
  getSupplierName(supplierId: number): string {

    const supplier = this.suppliers.find(
      s => Number(s.id) === Number(supplierId)
    );

    return supplier ? supplier.name : String(supplierId);
  }

  // GET MEDICINE NAME
  getMedicineName(medicineId: number): string {

    const medicine = this.medicines.find(
      m => Number(m.id) === Number(medicineId)
    );

    return medicine ? medicine.name : String(medicineId);
  }

  // SEARCH PURCHASES
  searchPurchases(): void {
    this.currentPage = 1;
    this.applySearch();
  }

  applySearch(): void {

    const searchValue = this.searchText.trim().toLowerCase();

    if (!searchValue) {

      this.filteredPurchases = [...this.purchases];

    } else {

      this.filteredPurchases = this.purchases.filter(item => {

        const supplierName = String(
          item.supplier?.name ||
          item.supplierName ||
          this.getSupplierName(item.supplierId)
        ).toLowerCase();

        const medicineName = String(
          item.medicine?.name ||
          item.medicineName ||
          this.getMedicineName(item.medicineId)
        ).toLowerCase();

        const purchaseId = String(item.id || '').toLowerCase();
        const qty = String(item.qty || '').toLowerCase();
        const rate = String(item.rate || '').toLowerCase();

        const amount = String(
          item.totalAmount ??
          item.amount ??
          (Number(item.qty) * Number(item.rate))
        ).toLowerCase();

        const date = String(item.date || '').toLowerCase();

        return (
          supplierName.includes(searchValue) ||
          medicineName.includes(searchValue) ||
          purchaseId.includes(searchValue) ||
          qty.includes(searchValue) ||
          rate.includes(searchValue) ||
          amount.includes(searchValue) ||
          date.includes(searchValue)
        );
      });

    }

    this.currentPage = 1;
  }

  // RESET SEARCH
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
    }
  }

  // CALCULATE TOTAL
  calculateTotal(): void {
    this.totalAmount = Number(this.qty) * Number(this.rate);
  }

  // SAVE PURCHASE
  savePurchase(): void {

    this.message = '';
    this.errorMessage = '';

    if (!this.supplierId || !this.medicineId) {
      this.errorMessage = 'Please select Supplier and Medicine';
      return;
    }

    if (this.qty <= 0 || this.rate <= 0) {
      this.errorMessage = 'Quantity and Rate must be greater than 0';
      return;
    }

    const purchase = {
      supplierId: Number(this.supplierId),
      medicineId: Number(this.medicineId),
      qty: Number(this.qty),
      rate: Number(this.rate)
    };

    this.isLoading = true;

    this.purchaseService.addPurchase(purchase).subscribe({

      next: (res: any) => {

        this.message =
          `Purchase successful! ${res.medicine || ''} Stock: ${res.currentStock ?? ''}`;

        this.supplierId = null;
        this.medicineId = null;
        this.qty = 1;
        this.rate = 0;
        this.totalAmount = 0;

        this.isLoading = false;

        this.loadPageData();
        this.cdr.detectChanges();
      },

      error: (err) => {

        console.error('Purchase Save Error:', err);

        this.errorMessage =
          err.error?.message ||
          (typeof err.error === 'string' ? err.error : '') ||
          'Purchase failed';

        this.isLoading = false;

        this.cdr.detectChanges();
      }

    });
  }

}
