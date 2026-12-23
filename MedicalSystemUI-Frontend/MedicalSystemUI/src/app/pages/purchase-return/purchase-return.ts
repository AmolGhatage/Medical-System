
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { PurchaseReturnService } from '../../services/purchase-return';

@Component({
  selector: 'app-purchase-return',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './purchase-return.html',
  styleUrl: './purchase-return.css'
})
export class PurchaseReturnComponent implements OnInit {

  purchases: any[] = [];
  medicines: any[] = [];
  suppliers: any[] = [];
  purchaseReturns: any[] = [];
  filteredPurchaseReturns: any[] = [];

  refId: number | null = null;
  qty: number = 1;

  searchText: string = '';

  isLoading = false;
  isDataLoading = false;

  message = '';
  errorMessage = '';

  // PAGINATION
  currentPage: number = 1;
  pageSize: number = 5;

  constructor(
    private purchaseReturnService: PurchaseReturnService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadPageData();
  }

  // PAGINATION GETTERS

  get totalPages(): number {
    return Math.ceil(this.filteredPurchaseReturns.length / this.pageSize);
  }

  get paginatedPurchaseReturns(): any[] {
    const startIndex = (this.currentPage - 1) * this.pageSize;

    return this.filteredPurchaseReturns.slice(
      startIndex,
      startIndex + this.pageSize
    );
  }

  get startRecord(): number {
    return this.filteredPurchaseReturns.length === 0
      ? 0
      : (this.currentPage - 1) * this.pageSize + 1;
  }

  get endRecord(): number {
    return Math.min(
      this.currentPage * this.pageSize,
      this.filteredPurchaseReturns.length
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
      purchases: this.purchaseReturnService.getAllPurchases(),
      medicines: this.purchaseReturnService.getAllMedicines(),
      suppliers: this.purchaseReturnService.getAllSuppliers(),
      purchaseReturns: this.purchaseReturnService.getAllPurchaseReturns()
    }).subscribe({

      next: (res: any) => {

        this.purchases = res.purchases || [];
        this.medicines = res.medicines || [];
        this.suppliers = res.suppliers || [];
        this.purchaseReturns = res.purchaseReturns || [];

        this.applySearch();

        this.isDataLoading = false;
        this.cdr.detectChanges();
      },

      error: (err: any) => {

        console.error('Purchase Return Page Load Error:', err);

        this.errorMessage = 'Unable to load Purchase Return Page data';
        this.isDataLoading = false;

        this.cdr.detectChanges();
      }
    });
  }

  // SEARCH PURCHASE RETURNS

  searchPurchaseReturns(): void {
    this.currentPage = 1;
    this.applySearch();
  }

  applySearch(): void {

    const searchValue = this.searchText.trim().toLowerCase();

    if (!searchValue) {
      this.filteredPurchaseReturns = [...this.purchaseReturns];
    } else {

      this.filteredPurchaseReturns = this.purchaseReturns.filter(item => {

        const purchaseId = String(item.purchaseId ?? item.refId ?? '');
        const returnId = String(item.id ?? '');
        const qty = String(item.qty ?? '');
        const medicineName = this.getPurchaseMedicineName(
          Number(item.purchaseId ?? item.refId)
        );
        const supplierName = this.getPurchaseSupplierName(
          Number(item.purchaseId ?? item.refId)
        );
        const date = String(item.date ?? '');

        return (
          returnId.toLowerCase().includes(searchValue) ||
          purchaseId.toLowerCase().includes(searchValue) ||
          qty.toLowerCase().includes(searchValue) ||
          medicineName.toLowerCase().includes(searchValue) ||
          supplierName.toLowerCase().includes(searchValue) ||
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

  // MEDICINE AND SUPPLIER DETAILS

  getMedicineName(medicineId: number): string {

    const medicine = this.medicines.find(
      m => Number(m.id) === Number(medicineId)
    );

    return medicine ? medicine.name : 'Unknown';
  }

  getSupplierName(supplierId: number): string {

    const supplier = this.suppliers.find(
      s => Number(s.id) === Number(supplierId)
    );

    return supplier ? supplier.name : 'Unknown';
  }

  getPurchase(id: number): any {

    return this.purchases.find(
      p => Number(p.id) === Number(id)
    );
  }

  getPurchasedQty(purchaseId: number): number {

    const purchase = this.getPurchase(purchaseId);

    return purchase ? Number(purchase.qty) : 0;
  }

  getAlreadyReturnedQty(purchaseId: number): number {

    return this.purchaseReturns
      .filter(r => Number(r.purchaseId) === Number(purchaseId))
      .reduce((total, r) => total + Number(r.qty), 0);
  }

  getRemainingQty(purchaseId: number): number {

    return this.getPurchasedQty(purchaseId) -
      this.getAlreadyReturnedQty(purchaseId);
  }

  getPurchaseMedicineName(purchaseId: number): string {

    const purchase = this.getPurchase(purchaseId);

    return purchase
      ? this.getMedicineName(purchase.medicineId)
      : 'Unknown';
  }

  getPurchaseSupplierName(purchaseId: number): string {

    const purchase = this.getPurchase(purchaseId);

    return purchase
      ? this.getSupplierName(purchase.supplierId)
      : 'Unknown';
  }

  // SAVE PURCHASE RETURN

  savePurchaseReturn(): void {

    this.message = '';
    this.errorMessage = '';

    if (!this.refId) {
      this.errorMessage = 'Please select Purchase';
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

    const purchaseReturn = {
      refId: Number(this.refId),
      qty: Number(this.qty)
    };

    this.isLoading = true;

    this.purchaseReturnService
      .addPurchaseReturn(purchaseReturn)
      .subscribe({

        next: (res: any) => {

          this.message =
            `Purchase Return successful! ${res.medicine || ''} Stock: ${res.currentStock ?? ''}`;

          this.refId = null;
          this.qty = 1;
          this.isLoading = false;

          this.loadPageData();
          this.cdr.detectChanges();
        },

        error: (err: any) => {

          console.error('Purchase Return Save Error:', err);

          this.errorMessage =
            typeof err.error === 'string'
              ? err.error
              : err.error?.message || 'Purchase Return failed';

          this.isLoading = false;
          this.cdr.detectChanges();
        }
      });
  }

}
