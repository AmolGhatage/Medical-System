
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MedicineService } from '../../services/medicine';

interface Medicine {
  id: number;
  name: string;
  batch: string;
  expiry: string;
  rate: number;
  currentStock: number;
}

@Component({
  selector: 'app-medicine',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterLink
  ],
  templateUrl: './medicine.html',
  styleUrl: './medicine.css'
})
export class MedicineComponent implements OnInit {

  medicines: Medicine[] = [];

  medicine: any = {
    name: '',
    batch: '',
    expiry: '',
    rate: 0
  };

  searchName = '';
  editId: number | null = null;

  message = '';
  errorMessage = '';
  isLoading = false;

  // PAGINATION
  currentPage = 1;
  pageSize = 5;

  constructor(
    private medicineService: MedicineService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadMedicines();
  }

  // PAGINATION GETTERS
  get totalPages(): number {
    return Math.ceil(this.medicines.length / this.pageSize);
  }

  get paginatedMedicines(): Medicine[] {
    const startIndex = (this.currentPage - 1) * this.pageSize;

    return this.medicines.slice(
      startIndex,
      startIndex + this.pageSize
    );
  }

  get startRecord(): number {
    return this.medicines.length === 0
      ? 0
      : (this.currentPage - 1) * this.pageSize + 1;
  }

  get endRecord(): number {
    return Math.min(
      this.currentPage * this.pageSize,
      this.medicines.length
    );
  }

  get pageNumbers(): number[] {
    return Array.from(
      { length: this.totalPages },
      (_, index) => index + 1
    );
  }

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

  // GET ALL MEDICINES
  loadMedicines(): void {

    this.isLoading = true;
    this.errorMessage = '';
    this.currentPage = 1;

    this.medicineService.getAllMedicines().subscribe({

      next: (response: Medicine[]) => {

        this.medicines = Array.isArray(response)
          ? response.map(item => ({
              ...item,
              name: item.name?.trim() || '',
              batch: item.batch?.trim() || ''
            }))
          : [];

        this.isLoading = false;

        console.log('Medicines Loaded:', this.medicines);
        console.log('Total Medicines:', this.medicines.length);

        this.cdr.detectChanges();
      },

      error: (error: any) => {

        console.error('Load Medicines Error:', error);

        this.medicines = [];
        this.errorMessage = 'Unable to load medicines';
        this.isLoading = false;

        this.cdr.detectChanges();
      }

    });
  }

  // ADD / UPDATE MEDICINE
  saveMedicine(): void {

    this.message = '';
    this.errorMessage = '';

    const medicineData = {
      name: String(this.medicine.name || '').trim(),
      batch: String(this.medicine.batch || '').trim(),
      expiry: this.medicine.expiry,
      rate: Number(this.medicine.rate)
    };

    if (
      !medicineData.name ||
      !medicineData.batch ||
      !medicineData.expiry ||
      !Number.isFinite(medicineData.rate) ||
      medicineData.rate <= 0
    ) {
      this.errorMessage = 'Please enter all medicine details';
      return;
    }

    this.isLoading = true;

    const request = this.editId !== null
      ? this.medicineService.updateMedicine(this.editId, medicineData)
      : this.medicineService.addMedicine(medicineData);

    request.subscribe({

      next: () => {

        this.message = this.editId !== null
          ? 'Medicine updated successfully'
          : 'Medicine added successfully';

        this.resetForm();
        this.loadMedicines();

      },

      error: (error: any) => {

        console.error('Save Medicine Error:', error);

        this.errorMessage =
          error.error?.message || 'Unable to save medicine';

        this.isLoading = false;
        this.cdr.detectChanges();

      }

    });
  }

  // EDIT MEDICINE
  editMedicine(item: Medicine): void {

    this.editId = item.id;

    this.medicine = {
      name: item.name,
      batch: item.batch,
      expiry: item.expiry.substring(0, 10),
      rate: item.rate
    };

    this.message = '';
    this.errorMessage = '';

  }

  // DELETE MEDICINE
  deleteMedicine(id: number): void {

    if (!confirm('Are you sure you want to delete this medicine?')) {
      return;
    }

    this.isLoading = true;

    this.medicineService.deleteMedicine(id).subscribe({

      next: () => {

        this.message = 'Medicine deleted successfully';
        this.loadMedicines();

      },

      error: (error: any) => {

        console.error('Delete Medicine Error:', error);

        this.errorMessage = 'Unable to delete medicine';
        this.isLoading = false;

        this.cdr.detectChanges();

      }

    });
  }

  // SEARCH MEDICINE
  search(): void {

    this.message = '';
    this.errorMessage = '';
    this.currentPage = 1;

    if (!this.searchName.trim()) {
      this.loadMedicines();
      return;
    }

    this.isLoading = true;

    this.medicineService.searchMedicine(this.searchName.trim()).subscribe({

      next: (response: Medicine[]) => {

        this.medicines = Array.isArray(response)
          ? response.map(item => ({
              ...item,
              name: item.name?.trim() || '',
              batch: item.batch?.trim() || ''
            }))
          : [];

        this.currentPage = 1;
        this.isLoading = false;
        this.cdr.detectChanges();

      },

      error: (error: any) => {

        console.error('Search Medicine Error:', error);

        this.errorMessage = 'Medicine search failed';
        this.isLoading = false;

        this.cdr.detectChanges();

      }

    });
  }

  // RESET FORM
  resetForm(): void {

    this.editId = null;

    this.medicine = {
      name: '',
      batch: '',
      expiry: '',
      rate: 0
    };

  }

}
