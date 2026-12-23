
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule, DatePipe, DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Router } from '@angular/router';
import { finalize, forkJoin } from 'rxjs';

interface Medicine {
  id: number;
  name: string;
  batch: string;
  expiry: string;
  rate: number;
  currentStock: number;
}

interface Supplier {
  id: number;
  name: string;
  type: string;
  phone: string;
}

interface StockReport {
  id: number;
  name: string;
  batch: string;
  expiry: string;
  purchaseQty: number;
  saleQty: number;
  saleReturnQty: number;
  purchaseReturnQty: number;
  currentStock: number;
}

interface LowStockReport {
  id: number;
  name: string;
  currentStock: number;
}

interface ExpiryReport {
  id: number;
  name: string;
  batch: string;
  expiry: string;
  currentStock: number;
}

@Component({
  selector: 'app-user-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, DatePipe, DecimalPipe],
  templateUrl: './user-dashboard.html',
  styleUrl: './user-dashboard.css'
})
export class UserDashboard implements OnInit {

  private apiUrl = 'https://localhost:7129/api';

  constructor(
    private http: HttpClient,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadMedicines();
  }

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token') || '';

    return new HttpHeaders({
      Authorization: `Bearer ${token}`
    });
  }

  // =========================
  // DASHBOARD
  // =========================

  activeSection = 'dashboard';
  hasLoaded = false;

  isLoading = false;
  errorMessage = '';

  medicines: Medicine[] = [];
  filteredMedicines: Medicine[] = [];
  searchText = '';

  totalMedicines = 0;
  availableMedicines = 0;
  totalStock = 0;

  showSection(section: string): void {
    this.activeSection = section;

    switch (section) {
      case 'dashboard':
        if (!this.hasLoaded && !this.isLoading) {
          this.loadMedicines();
        }
        break;

      case 'suppliers':
        if (!this.supplierHasLoaded && !this.supplierLoading) {
          this.loadSuppliers();
        }
        break;

      case 'sales':
        if (!this.saleHasLoaded && !this.saleDataLoading) {
          this.loadSalesData();
        }
        break;

      case 'sale-return':
        if (!this.saleReturnHasLoaded && !this.saleReturnLoading) {
          this.loadSaleReturnData();
        }
        break;

      case 'stock-report':
        if (!this.stockReportHasLoaded && !this.stockReportLoading) {
          this.loadStockReport();
        }
        break;

      case 'low-stock':
        if (!this.lowStockHasLoaded && !this.lowStockLoading) {
          this.loadLowStockReport();
        }
        break;

      case 'expiry-report':
        if (!this.expiryHasLoaded && !this.expiryLoading) {
          this.loadExpiryReport();
        }
        break;
    }

    this.cdr.detectChanges();
  }

  private updateMedicineSummary(): void {
    this.totalMedicines = this.medicines.length;

    this.availableMedicines = this.medicines.filter(
      m => Number(m.currentStock) > 0
    ).length;

    this.totalStock = this.medicines.reduce(
      (total, m) => total + Number(m.currentStock || 0),
      0
    );

    this.applySearch();
  }

  loadMedicines(): void {
    if (this.isLoading) return;

    this.isLoading = true;
    this.errorMessage = '';

    this.http.get<Medicine[]>(
      `${this.apiUrl}/Medicines`,
      { headers: this.getHeaders() }
    )
    .pipe(
      finalize(() => {
        this.isLoading = false;
        this.cdr.detectChanges();
      })
    )
    .subscribe({
      next: res => {
        this.medicines = Array.isArray(res) ? res : [];
        this.updateMedicineSummary();
        this.hasLoaded = true;
        this.cdr.detectChanges();
      },
      error: err => {
        console.error('Medicine Loading Error:', err);

        this.errorMessage =
          err.error?.message ||
          'Unable to load medicines. Please try again.';

        this.cdr.detectChanges();
      }
    });
  }

  applySearch(): void {
    const search = this.searchText.trim().toLowerCase();

    this.filteredMedicines = !search
      ? [...this.medicines]
      : this.medicines.filter(m =>
          String(m.name || '').toLowerCase().includes(search) ||
          String(m.batch || '').toLowerCase().includes(search)
        );
  }

  resetSearch(): void {
    this.searchText = '';
    this.applySearch();
  }

  // =========================
  // SUPPLIER
  // =========================

  suppliers: Supplier[] = [];
  filteredSuppliers: Supplier[] = [];
  supplierSearchText = '';

  supplierLoading = false;
  supplierErrorMessage = '';
  supplierHasLoaded = false;

  supplierCurrentPage = 1;
  supplierPageSize = 5;

  loadSuppliers(): void {
    if (this.supplierLoading) return;

    this.supplierLoading = true;
    this.supplierErrorMessage = '';

    this.http.get<Supplier[]>(
      `${this.apiUrl}/Suppliers`,
      { headers: this.getHeaders() }
    )
    .pipe(
      finalize(() => {
        this.supplierLoading = false;
        this.cdr.detectChanges();
      })
    )
    .subscribe({
      next: res => {
        this.suppliers = Array.isArray(res) ? res : [];
        this.applySupplierSearch();
        this.supplierHasLoaded = true;
        this.cdr.detectChanges();
      },
      error: err => {
        console.error('Supplier Load Error:', err);

        this.suppliers = [];
        this.filteredSuppliers = [];

        this.supplierErrorMessage =
          err.error?.message ||
          'Unable to load suppliers. Please try again.';

        this.cdr.detectChanges();
      }
    });
  }

  searchSuppliers(): void {
    this.applySupplierSearch();
  }

  applySupplierSearch(): void {
    const search = this.supplierSearchText.trim().toLowerCase();

    this.filteredSuppliers = !search
      ? [...this.suppliers]
      : this.suppliers.filter(item =>
          String(item.name || '').toLowerCase().includes(search) ||
          String(item.phone || '').toLowerCase().includes(search) ||
          String(item.type || '').toLowerCase().includes(search)
        );

    this.supplierCurrentPage = 1;
  }

  resetSupplierSearch(): void {
    this.supplierSearchText = '';
    this.applySupplierSearch();
  }

  get supplierTotalPages(): number {
    return Math.ceil(this.filteredSuppliers.length / this.supplierPageSize);
  }

  get paginatedSuppliers(): Supplier[] {
    const start = (this.supplierCurrentPage - 1) * this.supplierPageSize;
    return this.filteredSuppliers.slice(start, start + this.supplierPageSize);
  }

  get supplierStartRecord(): number {
    return this.filteredSuppliers.length
      ? (this.supplierCurrentPage - 1) * this.supplierPageSize + 1
      : 0;
  }

  get supplierEndRecord(): number {
    return Math.min(
      this.supplierCurrentPage * this.supplierPageSize,
      this.filteredSuppliers.length
    );
  }

  get supplierPageNumbers(): number[] {
    return Array.from({ length: this.supplierTotalPages }, (_, i) => i + 1);
  }

  changeSupplierPage(page: number): void {
    if (page >= 1 && page <= this.supplierTotalPages) {
      this.supplierCurrentPage = page;
    }
  }

  previousSupplierPage(): void {
    this.changeSupplierPage(this.supplierCurrentPage - 1);
  }

  nextSupplierPage(): void {
    this.changeSupplierPage(this.supplierCurrentPage + 1);
  }

  onSupplierPageSizeChange(): void {
    this.supplierCurrentPage = 1;
  }

  // =========================
  // SALES
  // =========================

  sales: any[] = [];
  filteredSales: any[] = [];

  medicineId: number | null = null;
  qty = 1;
  rate = 0;
  totalAmount = 0;

  saleSearchText = '';

  saleLoading = false;
  saleDataLoading = false;
  saleErrorMessage = '';
  saleMessage = '';
  saleHasLoaded = false;

  saleCurrentPage = 1;
  salePageSize = 5;

  loadSalesData(): void {
    if (this.saleDataLoading) return;

    this.saleDataLoading = true;
    this.saleErrorMessage = '';

    forkJoin({
      medicines: this.http.get<Medicine[]>(
        `${this.apiUrl}/Medicines`,
        { headers: this.getHeaders() }
      ),
      sales: this.http.get<any[]>(
        `${this.apiUrl}/Sales`,
        { headers: this.getHeaders() }
      )
    })
    .pipe(
      finalize(() => {
        this.saleDataLoading = false;
        this.cdr.detectChanges();
      })
    )
    .subscribe({
      next: res => {
        this.medicines = Array.isArray(res.medicines) ? res.medicines : [];
        this.sales = Array.isArray(res.sales) ? res.sales : [];

        this.updateMedicineSummary();
        this.applySaleSearch();
        this.saleHasLoaded = true;
        this.cdr.detectChanges();
      },
      error: err => {
        console.error('Sales Page Load Error:', err);

        this.saleErrorMessage =
          err.error?.message ||
          'Unable to load Sales data. Please try again.';

        this.cdr.detectChanges();
      }
    });
  }

  onMedicineChange(): void {
    const medicine = this.medicines.find(
      m => Number(m.id) === Number(this.medicineId)
    );

    this.rate = medicine ? Number(medicine.rate) : 0;
    this.calculateTotal();
  }

  calculateTotal(): void {
    this.totalAmount = Number(this.qty) * Number(this.rate);
  }

  getMedicineName(medicineId: number): string {
    const medicine = this.medicines.find(
      m => Number(m.id) === Number(medicineId)
    );

    return medicine ? medicine.name : 'Unknown';
  }

  searchSales(): void {
    this.applySaleSearch();
  }

  applySaleSearch(): void {
    const search = this.saleSearchText.trim().toLowerCase();

    this.filteredSales = !search
      ? [...this.sales]
      : this.sales.filter(item => {
          const medicineName = String(
            item.medicine?.name ||
            item.medicineName ||
            this.getMedicineName(Number(item.medicineId))
          ).toLowerCase();

          const amount = Number(item.qty || 0) * Number(item.rate || 0);

          return (
            medicineName.includes(search) ||
            String(item.id || '').includes(search) ||
            String(item.qty || '').includes(search) ||
            String(item.rate || '').includes(search) ||
            String(amount).includes(search) ||
            String(item.soldBy || '').toLowerCase().includes(search) ||
            String(item.date || '').toLowerCase().includes(search)
          );
        });

    this.saleCurrentPage = 1;
  }

  resetSaleSearch(): void {
    this.saleSearchText = '';
    this.applySaleSearch();
  }

  get saleTotalPages(): number {
    return Math.ceil(this.filteredSales.length / this.salePageSize);
  }

  get paginatedSales(): any[] {
    const start = (this.saleCurrentPage - 1) * this.salePageSize;
    return this.filteredSales.slice(start, start + this.salePageSize);
  }

  get saleStartRecord(): number {
    return this.filteredSales.length
      ? (this.saleCurrentPage - 1) * this.salePageSize + 1
      : 0;
  }

  get saleEndRecord(): number {
    return Math.min(
      this.saleCurrentPage * this.salePageSize,
      this.filteredSales.length
    );
  }

  get salePageNumbers(): number[] {
    return Array.from({ length: this.saleTotalPages }, (_, i) => i + 1);
  }

  changeSalePage(page: number): void {
    if (page >= 1 && page <= this.saleTotalPages) {
      this.saleCurrentPage = page;
    }
  }

  previousSalePage(): void {
    this.changeSalePage(this.saleCurrentPage - 1);
  }

  nextSalePage(): void {
    this.changeSalePage(this.saleCurrentPage + 1);
  }

  onSalePageSizeChange(): void {
    this.saleCurrentPage = 1;
  }

  saveSale(): void {
    this.saleMessage = '';
    this.saleErrorMessage = '';

    if (!this.medicineId) {
      this.saleErrorMessage = 'Please select Medicine';
      return;
    }

    if (this.qty <= 0 || !Number.isInteger(Number(this.qty))) {
      this.saleErrorMessage = 'Please enter a valid quantity';
      return;
    }

    const medicine = this.medicines.find(
      m => Number(m.id) === Number(this.medicineId)
    );

    if (!medicine) {
      this.saleErrorMessage = 'Medicine not found';
      return;
    }

    if (medicine.currentStock < this.qty) {
      this.saleErrorMessage =
        `Not enough stock. Available: ${medicine.currentStock}`;
      return;
    }

    this.saleLoading = true;

    this.http.post<any>(
      `${this.apiUrl}/Sales`,
      {
        medicineId: Number(this.medicineId),
        qty: Number(this.qty)
      },
      { headers: this.getHeaders() }
    )
    .pipe(
      finalize(() => {
        this.saleLoading = false;
        this.cdr.detectChanges();
      })
    )
    .subscribe({
      next: res => {
        this.saleMessage =
          `Sale successful! ${res.medicine || ''} Stock: ${res.currentStock ?? ''}`;

        this.medicineId = null;
        this.qty = 1;
        this.rate = 0;
        this.totalAmount = 0;

        this.saleHasLoaded = false;
        this.hasLoaded = false;

        this.loadSalesData();
        this.loadMedicines();
      },
      error: err => {
        console.error('Sale Save Error:', err);

        this.saleErrorMessage =
          typeof err.error === 'string'
            ? err.error
            : err.error?.message || 'Sale failed';

        this.cdr.detectChanges();
      }
    });
  }

  // =========================
  // SALE RETURN
  // =========================

  saleReturns: any[] = [];
  filteredSaleReturns: any[] = [];

  selectedSaleId: number | null = null;
  returnQty = 1;
  returnRate = 0;
  returnAmount = 0;

  saleReturnSearchText = '';

  saleReturnLoading = false;
  saleReturnSaving = false;

  saleReturnErrorMessage = '';
  saleReturnMessage = '';
  saleReturnHasLoaded = false;

  saleReturnCurrentPage = 1;
  saleReturnPageSize = 5;

  loadSaleReturnData(): void {
    if (this.saleReturnLoading) return;

    this.saleReturnLoading = true;
    this.saleReturnErrorMessage = '';

    forkJoin({
      medicines: this.http.get<Medicine[]>(
        `${this.apiUrl}/Medicines`,
        { headers: this.getHeaders() }
      ),
      sales: this.http.get<any[]>(
        `${this.apiUrl}/Sales`,
        { headers: this.getHeaders() }
      ),
      saleReturns: this.http.get<any[]>(
        `${this.apiUrl}/SaleReturns`,
        { headers: this.getHeaders() }
      )
    })
    .pipe(
      finalize(() => {
        this.saleReturnLoading = false;
        this.cdr.detectChanges();
      })
    )
    .subscribe({
      next: res => {
        this.medicines = Array.isArray(res.medicines) ? res.medicines : [];
        this.sales = Array.isArray(res.sales) ? res.sales : [];
        this.saleReturns = Array.isArray(res.saleReturns) ? res.saleReturns : [];

        this.updateMedicineSummary();
        this.applySaleReturnSearch();
        this.saleReturnHasLoaded = true;
        this.cdr.detectChanges();
      },
      error: err => {
        console.error('Sale Return Load Error:', err);

        this.saleReturnErrorMessage =
          typeof err.error === 'string'
            ? err.error
            : err.error?.message ||
              'Unable to load Sale Return data. Please try again.';

        this.cdr.detectChanges();
      }
    });
  }

  getSaleMedicineName(saleId: number): string {
    const sale = this.sales.find(s => Number(s.id) === Number(saleId));

    return sale
      ? this.getMedicineName(Number(sale.medicineId))
      : 'Unknown';
  }

  getSaleRate(saleId: number): number {
    const sale = this.sales.find(s => Number(s.id) === Number(saleId));
    return sale ? Number(sale.rate || 0) : 0;
  }

  getSoldQuantity(saleId: number): number {
    const sale = this.sales.find(s => Number(s.id) === Number(saleId));
    return sale ? Number(sale.qty || 0) : 0;
  }

  getAlreadyReturnedQuantity(saleId: number): number {
    return this.saleReturns
      .filter(r => Number(r.saleId) === Number(saleId))
      .reduce((total, item) => total + Number(item.qty || 0), 0);
  }

  getRemainingReturnQuantity(saleId: number): number {
    return Math.max(
      0,
      this.getSoldQuantity(saleId) -
      this.getAlreadyReturnedQuantity(saleId)
    );
  }

  getRemainingQty(saleId: number): number {
    return this.getRemainingReturnQuantity(saleId);
  }

  get remainingQty(): number {
    return this.selectedSaleId
      ? this.getRemainingReturnQuantity(this.selectedSaleId)
      : 0;
  }

  onSaleReturnChange(): void {
    const sale = this.sales.find(
      s => Number(s.id) === Number(this.selectedSaleId)
    );

    if (sale) {
      this.returnRate = Number(sale.rate || 0);

      const remaining = this.getRemainingReturnQuantity(Number(sale.id));
      this.returnQty = remaining > 0 ? 1 : 0;

      this.calculateReturnAmount();
    } else {
      this.returnRate = 0;
      this.returnQty = 1;
      this.returnAmount = 0;
    }
  }

  calculateReturnAmount(): void {
    this.returnAmount =
      Number(this.returnQty || 0) * Number(this.returnRate || 0);
  }

  saveSaleReturn(): void {
    this.saleReturnMessage = '';
    this.saleReturnErrorMessage = '';

    if (this.saleReturnSaving) return;

    if (!this.selectedSaleId) {
      this.saleReturnErrorMessage = 'Please select Sale';
      return;
    }

    if (
      this.returnQty <= 0 ||
      !Number.isInteger(Number(this.returnQty))
    ) {
      this.saleReturnErrorMessage = 'Please enter a valid return quantity';
      return;
    }

    const sale = this.sales.find(
      s => Number(s.id) === Number(this.selectedSaleId)
    );

    if (!sale) {
      this.saleReturnErrorMessage = 'Sale not found';
      return;
    }

    const remaining = this.getRemainingReturnQuantity(this.selectedSaleId);

    if (Number(this.returnQty) > remaining) {
      this.saleReturnErrorMessage =
        `Maximum return quantity allowed: ${remaining}`;
      return;
    }

    this.saleReturnSaving = true;

    this.http.post<any>(
      `${this.apiUrl}/SaleReturns`,
      {
        refId: Number(this.selectedSaleId),
        qty: Number(this.returnQty)
      },
      { headers: this.getHeaders() }
    )
    .pipe(
      finalize(() => {
        this.saleReturnSaving = false;
        this.cdr.detectChanges();
      })
    )
    .subscribe({
      next: res => {
        this.saleReturnMessage =
          res.message ||
          `Sale Return successful! ${res.medicine || ''} Stock: ${res.currentStock ?? ''}`;

        this.selectedSaleId = null;
        this.returnQty = 1;
        this.returnRate = 0;
        this.returnAmount = 0;

        this.saleReturnHasLoaded = false;
        this.saleHasLoaded = false;
        this.hasLoaded = false;

        this.loadSaleReturnData();
        this.loadSalesData();
        this.loadMedicines();
      },
      error: err => {
        console.error('Sale Return Save Error:', err);

        this.saleReturnErrorMessage =
          typeof err.error === 'string'
            ? err.error
            : err.error?.message || 'Sale Return failed';

        this.cdr.detectChanges();
      }
    });
  }

  searchSaleReturns(): void {
    this.applySaleReturnSearch();
  }

  applySaleReturnSearch(): void {
    const search = this.saleReturnSearchText.trim().toLowerCase();

    this.filteredSaleReturns = !search
      ? [...this.saleReturns]
      : this.saleReturns.filter(item => {
          const medicineName = this.getMedicineName(
            Number(item.medicineId)
          ).toLowerCase();

          const rate = this.getSaleRate(Number(item.saleId));
          const amount = Number(item.qty || 0) * rate;

          return (
            String(item.saleId || '').includes(search) ||
            String(item.id || '').includes(search) ||
            medicineName.includes(search) ||
            String(item.qty || '').includes(search) ||
            String(rate).includes(search) ||
            String(amount).includes(search)
          );
        });

    this.saleReturnCurrentPage = 1;
  }

  resetSaleReturnSearch(): void {
    this.saleReturnSearchText = '';
    this.applySaleReturnSearch();
  }

  get saleReturnTotalPages(): number {
    return Math.ceil(
      this.filteredSaleReturns.length / this.saleReturnPageSize
    );
  }

  get paginatedSaleReturns(): any[] {
    const start = (this.saleReturnCurrentPage - 1) * this.saleReturnPageSize;

    return this.filteredSaleReturns.slice(
      start,
      start + this.saleReturnPageSize
    );
  }

  get saleReturnStartRecord(): number {
    return this.filteredSaleReturns.length
      ? (this.saleReturnCurrentPage - 1) * this.saleReturnPageSize + 1
      : 0;
  }

  get saleReturnEndRecord(): number {
    return Math.min(
      this.saleReturnCurrentPage * this.saleReturnPageSize,
      this.filteredSaleReturns.length
    );
  }

  get saleReturnPageNumbers(): number[] {
    return Array.from(
      { length: this.saleReturnTotalPages },
      (_, i) => i + 1
    );
  }

  changeSaleReturnPage(page: number): void {
    if (page >= 1 && page <= this.saleReturnTotalPages) {
      this.saleReturnCurrentPage = page;
    }
  }

  previousSaleReturnPage(): void {
    this.changeSaleReturnPage(this.saleReturnCurrentPage - 1);
  }

  nextSaleReturnPage(): void {
    this.changeSaleReturnPage(this.saleReturnCurrentPage + 1);
  }

  onSaleReturnPageSizeChange(): void {
    this.saleReturnCurrentPage = 1;
  }

  // =========================
  // STOCK REPORT
  // =========================

  stockReport: StockReport[] = [];
  filteredStockReport: StockReport[] = [];

  stockSearchText = '';

  stockReportLoading = false;
  stockReportErrorMessage = '';
  stockReportHasLoaded = false;

  stockCurrentPage = 1;
  stockPageSize = 5;

  loadStockReport(): void {
    if (this.stockReportLoading) return;

    this.stockReportLoading = true;
    this.stockReportErrorMessage = '';

    this.http.get<StockReport[]>(
      `${this.apiUrl}/Reports/stock`,
      { headers: this.getHeaders() }
    )
    .pipe(
      finalize(() => {
        this.stockReportLoading = false;
        this.cdr.detectChanges();
      })
    )
    .subscribe({
      next: res => {
        this.stockReport = Array.isArray(res) ? res : [];
        this.applyStockSearch();
        this.stockReportHasLoaded = true;
        this.cdr.detectChanges();
      },
      error: err => {
        console.error('Stock Report Load Error:', err);

        this.stockReportErrorMessage =
          typeof err.error === 'string'
            ? err.error
            : err.error?.message ||
              'Unable to load Stock Report. Please try again.';

        this.stockReportHasLoaded = false;
        this.cdr.detectChanges();
      }
    });
  }

  searchStockReport(): void {
    this.applyStockSearch();
  }

  applyStockSearch(): void {
    const search = this.stockSearchText.trim().toLowerCase();

    this.filteredStockReport = !search
      ? [...this.stockReport]
      : this.stockReport.filter(item =>
          String(item.name || '').toLowerCase().includes(search) ||
          String(item.batch || '').toLowerCase().includes(search) ||
          String(item.id || '').includes(search)
        );

    this.stockCurrentPage = 1;
  }

  resetStockSearch(): void {
    this.stockSearchText = '';
    this.applyStockSearch();
  }

  get stockTotalPages(): number {
    return Math.ceil(
      this.filteredStockReport.length / this.stockPageSize
    );
  }

  get paginatedStockReport(): StockReport[] {
    const start = (this.stockCurrentPage - 1) * this.stockPageSize;
    return this.filteredStockReport.slice(start, start + this.stockPageSize);
  }

  get stockStartRecord(): number {
    return this.filteredStockReport.length
      ? (this.stockCurrentPage - 1) * this.stockPageSize + 1
      : 0;
  }

  get stockEndRecord(): number {
    return Math.min(
      this.stockCurrentPage * this.stockPageSize,
      this.filteredStockReport.length
    );
  }

  get stockPageNumbers(): number[] {
    return Array.from({ length: this.stockTotalPages }, (_, i) => i + 1);
  }

  changeStockPage(page: number): void {
    if (page >= 1 && page <= this.stockTotalPages) {
      this.stockCurrentPage = page;
    }
  }

  previousStockPage(): void {
    this.changeStockPage(this.stockCurrentPage - 1);
  }

  nextStockPage(): void {
    this.changeStockPage(this.stockCurrentPage + 1);
  }

  onStockPageSizeChange(): void {
    this.stockCurrentPage = 1;
  }

  refreshStockReport(): void {
    if (this.stockReportLoading) return;

    this.stockReportHasLoaded = false;
    this.loadStockReport();
  }

  // =========================
  // LOW STOCK REPORT
  // =========================

  lowStockList: LowStockReport[] = [];
  filteredLowStockList: LowStockReport[] = [];

  lowStockLimit = 10;
  lowStockSearchText = '';

  lowStockLoading = false;
  lowStockErrorMessage = '';
  lowStockHasLoaded = false;

  lowStockCurrentPage = 1;
  lowStockPageSize = 5;

  loadLowStockReport(): void {
    if (this.lowStockLoading) return;

    this.lowStockLoading = true;
    this.lowStockErrorMessage = '';

    this.http.get<LowStockReport[]>(
      `${this.apiUrl}/Reports/low-stock?limit=${this.lowStockLimit}`,
      { headers: this.getHeaders() }
    )
    .pipe(
      finalize(() => {
        this.lowStockLoading = false;
        this.cdr.detectChanges();
      })
    )
    .subscribe({
      next: res => {
        this.lowStockList = Array.isArray(res) ? res : [];
        this.applyLowStockSearch();
        this.lowStockHasLoaded = true;
        this.cdr.detectChanges();
      },
      error: err => {
        console.error('Low Stock Report Error:', err);

        this.lowStockErrorMessage =
          typeof err.error === 'string'
            ? err.error
            : err.error?.message ||
              'Unable to load Low Stock Report. Please try again.';

        this.lowStockList = [];
        this.filteredLowStockList = [];
        this.lowStockHasLoaded = false;

        this.cdr.detectChanges();
      }
    });
  }

  onLowStockLimitChange(value: string): void {
    this.lowStockLimit = Number(value);
    this.lowStockCurrentPage = 1;
    this.lowStockHasLoaded = false;
    this.loadLowStockReport();
  }

  searchLowStock(): void {
    this.applyLowStockSearch();
  }

  applyLowStockSearch(): void {
    const search = this.lowStockSearchText.trim().toLowerCase();

    this.filteredLowStockList = !search
      ? [...this.lowStockList]
      : this.lowStockList.filter(item => {
          const status = this.getLowStockStatus(item.currentStock);

          return (
            String(item.id || '').includes(search) ||
            String(item.name || '').toLowerCase().includes(search) ||
            String(item.currentStock ?? '').includes(search) ||
            status.toLowerCase().includes(search)
          );
        });

    this.lowStockCurrentPage = 1;
  }

  resetLowStockSearch(): void {
    this.lowStockSearchText = '';
    this.applyLowStockSearch();
  }

  getLowStockStatus(stock: number): string {
    return stock <= 0 ? 'Out of Stock' : 'Low Stock';
  }

  get lowStockTotalPages(): number {
    return Math.ceil(
      this.filteredLowStockList.length / this.lowStockPageSize
    );
  }

  get paginatedLowStockList(): LowStockReport[] {
    const start = (this.lowStockCurrentPage - 1) * this.lowStockPageSize;
    return this.filteredLowStockList.slice(start, start + this.lowStockPageSize);
  }

  get lowStockStartRecord(): number {
    return this.filteredLowStockList.length
      ? (this.lowStockCurrentPage - 1) * this.lowStockPageSize + 1
      : 0;
  }

  get lowStockEndRecord(): number {
    return Math.min(
      this.lowStockCurrentPage * this.lowStockPageSize,
      this.filteredLowStockList.length
    );
  }

  get lowStockPageNumbers(): number[] {
    return Array.from(
      { length: this.lowStockTotalPages },
      (_, i) => i + 1
    );
  }

  changeLowStockPage(page: number): void {
    if (page >= 1 && page <= this.lowStockTotalPages) {
      this.lowStockCurrentPage = page;
    }
  }

  previousLowStockPage(): void {
    this.changeLowStockPage(this.lowStockCurrentPage - 1);
  }

  nextLowStockPage(): void {
    this.changeLowStockPage(this.lowStockCurrentPage + 1);
  }

  onLowStockPageSizeChange(): void {
    this.lowStockCurrentPage = 1;
  }

  refreshLowStockReport(): void {
    if (this.lowStockLoading) return;

    this.lowStockHasLoaded = false;
    this.loadLowStockReport();
  }

  // =========================
  // EXPIRY REPORT - VIEW ONLY
  // =========================

  expiryList: ExpiryReport[] = [];
  filteredExpiryList: ExpiryReport[] = [];

  expiryDays = 90;
  expirySearchText = '';

  expiryLoading = false;
  expiryErrorMessage = '';
  expiryHasLoaded = false;

  expiryCurrentPage = 1;
  expiryPageSize = 5;

  loadExpiryReport(): void {
    if (this.expiryLoading) return;

    this.expiryLoading = true;
    this.expiryErrorMessage = '';

    this.http.get<ExpiryReport[]>(
      `${this.apiUrl}/Reports/expiry?days=${this.expiryDays}`,
      { headers: this.getHeaders() }
    )
    .pipe(
      finalize(() => {
        this.expiryLoading = false;
        this.cdr.detectChanges();
      })
    )
    .subscribe({
      next: res => {
        this.expiryList = Array.isArray(res) ? res : [];
        this.applyExpirySearch();
        this.expiryHasLoaded = true;
        this.cdr.detectChanges();
      },
      error: err => {
        console.error('Expiry Report Error:', err);

        this.expiryErrorMessage =
          typeof err.error === 'string'
            ? err.error
            : err.error?.message ||
              'Unable to load Expiry Report. Please try again.';

        this.expiryList = [];
        this.filteredExpiryList = [];
        this.expiryHasLoaded = false;

        this.cdr.detectChanges();
      }
    });
  }

  onExpiryDaysChange(value: string): void {
    this.expiryDays = Number(value);
    this.expiryCurrentPage = 1;
    this.expiryHasLoaded = false;
    this.loadExpiryReport();
  }

  searchExpiry(): void {
    this.applyExpirySearch();
  }

  applyExpirySearch(): void {
    const search = this.expirySearchText.trim().toLowerCase();

    this.filteredExpiryList = !search
      ? [...this.expiryList]
      : this.expiryList.filter(item =>
          String(item.id || '').includes(search) ||
          String(item.name || '').toLowerCase().includes(search) ||
          String(item.batch || '').toLowerCase().includes(search) ||
          String(item.expiry || '').toLowerCase().includes(search) ||
          String(item.currentStock ?? '').includes(search)
        );

    this.expiryCurrentPage = 1;
  }

  resetExpirySearch(): void {
    this.expirySearchText = '';
    this.applyExpirySearch();
  }

  getExpiryStatus(expiry: string): string {
    const expiryDate = new Date(expiry);
    const today = new Date();

    today.setHours(0, 0, 0, 0);
    expiryDate.setHours(0, 0, 0, 0);

    return expiryDate < today ? 'Expired' : 'Near Expiry';
  }

  get expiryTotalPages(): number {
    return Math.ceil(
      this.filteredExpiryList.length / this.expiryPageSize
    );
  }

  get paginatedExpiryList(): ExpiryReport[] {
    const start = (this.expiryCurrentPage - 1) * this.expiryPageSize;
    return this.filteredExpiryList.slice(start, start + this.expiryPageSize);
  }

  get expiryStartRecord(): number {
    return this.filteredExpiryList.length
      ? (this.expiryCurrentPage - 1) * this.expiryPageSize + 1
      : 0;
  }

  get expiryEndRecord(): number {
    return Math.min(
      this.expiryCurrentPage * this.expiryPageSize,
      this.filteredExpiryList.length
    );
  }

  get expiryPageNumbers(): number[] {
    return Array.from({ length: this.expiryTotalPages }, (_, i) => i + 1);
  }

  changeExpiryPage(page: number): void {
    if (page >= 1 && page <= this.expiryTotalPages) {
      this.expiryCurrentPage = page;
    }
  }

  previousExpiryPage(): void {
    this.changeExpiryPage(this.expiryCurrentPage - 1);
  }

  nextExpiryPage(): void {
    this.changeExpiryPage(this.expiryCurrentPage + 1);
  }

  onExpiryPageSizeChange(): void {
    this.expiryCurrentPage = 1;
  }

  refreshExpiryReport(): void {
    if (this.expiryLoading) return;

    this.expiryHasLoaded = false;
    this.loadExpiryReport();
  }

  // =========================
  // LOGOUT
  // =========================

  logout(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('role');

    this.router.navigate(['/login']);
  }
}
