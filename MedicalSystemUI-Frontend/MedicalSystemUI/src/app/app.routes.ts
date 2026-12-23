
import { Routes } from '@angular/router';
import { Login } from './pages/login/login';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },

  { path: 'login', component: Login },

  {
    path: 'admin-dashboard',
    loadComponent: () =>
      import('./pages/admin-dashboard/admin-dashboard')
        .then(m => m.AdminDashboard)
  },

  {
    path: 'user-dashboard',
    loadComponent: () =>
      import('./pages/user-dashboard/user-dashboard')
        .then(m => m.UserDashboard)
  },

  {
    path: 'user-management',
    loadComponent: () =>
      import('./pages/user-management/user-management')
        .then(m => m.UserManagement)
  },

  {
    path: 'medicine',
    loadComponent: () =>
      import('./pages/medicine/medicine')
        .then(m => m.MedicineComponent)
  },

  {
    path: 'supplier',
    loadComponent: () =>
      import('./pages/supplier/supplier')
        .then(m => m.SupplierComponent)
  },

  {
    path: 'purchase',
    loadComponent: () =>
      import('./pages/purchase/purchase')
        .then(m => m.PurchaseComponent)
  },

  {
    path: 'sale',
    loadComponent: () =>
      import('./pages/sale/sale')
        .then(m => m.SaleComponent)
  },

  {
    path: 'sale-return',
    loadComponent: () =>
      import('./pages/sale-return/sale-return')
        .then(m => m.SaleReturnComponent)
  },

  {
    path: 'purchase-return',
    loadComponent: () =>
      import('./pages/purchase-return/purchase-return')
        .then(m => m.PurchaseReturnComponent)
  },

  {
    path: 'stock-report',
    loadComponent: () =>
      import('./pages/stock-report/stock-report')
        .then(m => m.StockReportComponent)
  },

  {
    path: 'low-stock-report',
    loadComponent: () =>
      import('./pages/low-stock-report/low-stock-report')
        .then(m => m.LowStockReportComponent)
  },

  {
    path: 'expiry-report',
    loadComponent: () =>
      import('./pages/expiry-report/expiry-report')
        .then(m => m.ExpiryReportComponent)
  },

  {
    path: 'sale-report',
    loadComponent: () =>
      import('./pages/sale-report/sale-report')
        .then(m => m.SaleReportComponent)
  },

  {
    path: 'purchase-report',
    loadComponent: () =>
      import('./pages/purchase-report/purchase-report')
        .then(m => m.PurchaseReportComponent)
  },

  { path: '**', redirectTo: 'login' }
];
