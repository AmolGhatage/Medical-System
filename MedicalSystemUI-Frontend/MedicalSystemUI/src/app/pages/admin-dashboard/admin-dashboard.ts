
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { HttpClient, HttpHeaders } from '@angular/common/http';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './admin-dashboard.html',
  styleUrl: './admin-dashboard.css'
})
export class AdminDashboard implements OnInit {

  totalMedicines = 0;
  totalStockValue = 0;

  todaySalesCount = 0;
  todaySalesQty = 0;
  todaySalesAmount = 0;

  lowStockCount = 0;
  outOfStockCount = 0;

  isLoading = false;
  errorMessage = '';

  // Reports Dropdown
  isReportsOpen = false;

  private apiUrl = 'https://localhost:7129/api/Dashboard/summary';

  constructor(
    private router: Router,
    private http: HttpClient,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadDashboardSummary();
  }

  loadDashboardSummary(): void {

    this.isLoading = true;
    this.errorMessage = '';

    const token = localStorage.getItem('token') || '';

    const headers = new HttpHeaders({
      Authorization: `Bearer ${token}`
    });

    this.http.get<any>(this.apiUrl, { headers }).subscribe({

      next: (res) => {
        this.totalMedicines = res?.totalMedicines || 0;
        this.totalStockValue = res?.totalStockValue || 0;

        this.todaySalesCount = res?.todaySalesCount || 0;
        this.todaySalesQty = res?.todaySalesQty || 0;
        this.todaySalesAmount = res?.todaySalesAmount || 0;

        this.lowStockCount = res?.lowStockCount || 0;
        this.outOfStockCount = res?.outOfStockCount || 0;

        this.isLoading = false;
        this.cdr.detectChanges();
      },

      error: (err: any) => {
        console.error('Dashboard Summary Error:', err);

        this.errorMessage =
          err.error?.message || 'Unable to load Dashboard Summary';

        this.isLoading = false;
        this.cdr.detectChanges();
      }

    });
  }

  refreshDashboard(): void {
    this.loadDashboardSummary();
  }

  // Reports Dropdown Toggle
  toggleReports(): void {
    this.isReportsOpen = !this.isReportsOpen;
  }

  openUserManagement(): void {
    this.router.navigate(['/user-management']);
  }

  openMedicine(): void {
    this.router.navigate(['/medicine']);
  }

  openSupplier(): void {
    this.router.navigate(['/supplier']);
  }

  openPurchase(): void {
    this.router.navigate(['/purchase']);
  }

  openSale(): void {
    this.router.navigate(['/sale']);
  }

  openSaleReturn(): void {
    this.router.navigate(['/sale-return']);
  }

  openPurchaseReturn(): void {
    this.router.navigate(['/purchase-return']);
  }

  openStockReport(): void {
    this.router.navigate(['/stock-report']);
  }

  openLowStockReport(): void {
    this.router.navigate(['/low-stock-report']);
  }

  openExpiryReport(): void {
    this.router.navigate(['/expiry-report']);
  }

  openSaleReport(): void {
    this.router.navigate(['/sale-report']);
  }

  openPurchaseReport(): void {
    this.router.navigate(['/purchase-report']);
  }

  logout(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    this.router.navigate(['/login']);
  }
}
