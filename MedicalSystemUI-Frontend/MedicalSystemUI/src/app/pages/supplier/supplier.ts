
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { SupplierService } from '../../services/supplier';

interface Supplier {
  id: number;
  name: string;
  type: string;
  phone: string;
}

@Component({
  selector: 'app-supplier',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './supplier.html',
  styleUrl: './supplier.css'
})
export class SupplierComponent implements OnInit {

  suppliers: Supplier[] = [];
  filteredSuppliers: Supplier[] = [];

  name: string = '';
  type: string = 'Wholesale';
  phone: string = '';

  searchText: string = '';

  isLoading: boolean = false;
  message: string = '';
  errorMessage: string = '';

  // PAGINATION
  currentPage: number = 1;
  pageSize: number = 5;

  constructor(
    private supplierService: SupplierService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadSuppliers();
  }

  // PAGINATION GETTERS
  get totalPages(): number {
    return Math.ceil(this.filteredSuppliers.length / this.pageSize);
  }

  get paginatedSuppliers(): Supplier[] {
    const startIndex = (this.currentPage - 1) * this.pageSize;

    return this.filteredSuppliers.slice(
      startIndex,
      startIndex + this.pageSize
    );
  }

  get startRecord(): number {
    return this.filteredSuppliers.length === 0
      ? 0
      : (this.currentPage - 1) * this.pageSize + 1;
  }

  get endRecord(): number {
    return Math.min(
      this.currentPage * this.pageSize,
      this.filteredSuppliers.length
    );
  }

  get pageNumbers(): number[] {
    return Array.from(
      { length: this.totalPages },
      (_, index) => index + 1
    );
  }

  // LOAD SUPPLIERS
  loadSuppliers(): void {

    this.isLoading = true;
    this.errorMessage = '';

    this.supplierService.getAllSuppliers().subscribe({

      next: (res: Supplier[]) => {

        this.suppliers = Array.isArray(res) ? res : [];

        this.applySearch();

        this.isLoading = false;
        this.cdr.detectChanges();

      },

      error: (err: any) => {

        console.error('Supplier Load Error:', err);

        this.suppliers = [];
        this.filteredSuppliers = [];
        this.errorMessage = 'Unable to load suppliers';

        this.isLoading = false;
        this.cdr.detectChanges();

      }

    });
  }

  // SEARCH SUPPLIERS
  searchSuppliers(): void {
    this.currentPage = 1;
    this.applySearch();
  }

  applySearch(): void {

    const searchValue = this.searchText.trim().toLowerCase();

    if (!searchValue) {
      this.filteredSuppliers = [...this.suppliers];
    } else {
      this.filteredSuppliers = this.suppliers.filter(item =>
        (item.name || '').toLowerCase().includes(searchValue) ||
        (item.phone || '').toLowerCase().includes(searchValue) ||
        (item.type || '').toLowerCase().includes(searchValue)
      );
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

  // ADD SUPPLIER
  saveSupplier(): void {

    this.message = '';
    this.errorMessage = '';

    if (!this.name.trim() || !this.phone.trim()) {
      this.errorMessage = 'Please enter Supplier Name and Phone';
      return;
    }

    const supplier = {
      name: this.name.trim(),
      type: this.type,
      phone: this.phone.trim()
    };

    this.isLoading = true;

    this.supplierService.addSupplier(supplier).subscribe({

      next: () => {

        this.message = 'Supplier added successfully!';

        this.name = '';
        this.type = 'Wholesale';
        this.phone = '';

        this.isLoading = false;

        this.loadSuppliers();

      },

      error: (err: any) => {

        console.error('Supplier Save Error:', err);

        this.errorMessage =
          err.error?.message ||
          err.error ||
          'Supplier save failed';

        this.isLoading = false;
        this.cdr.detectChanges();

      }

    });
  }

}
