import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { SaleService } from '../../core/services/sale.service';
import { PaginatedResponse, SaleDetails } from '../../core/models/models';
import * as XLSX from 'xlsx';

@Component({
  selector: 'app-reports',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './reports.component.html',
  styleUrl: './reports.component.scss'
})
export class ReportsComponent {
  private saleService = inject(SaleService);
  private fb = inject(FormBuilder);

  filterForm: FormGroup;
  reportData: PaginatedResponse<any> | null = null;
  loading = false;
  currentPage = 1;
  pageSize = 10;
  showDetailsModal = false;
  selectedSale: SaleDetails | null = null;
  loadingDetails = false;

  constructor() {
    const today = new Date();
    const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);
    
    this.filterForm = this.fb.group({
      startDate: [this.formatDate(firstDay), Validators.required],
      endDate: [this.formatDate(today), Validators.required]
    });
  }

  formatDate(date: Date): string {
    return date.toISOString().split('T')[0];
  }

  loadReport(page: number = 1) {
    if (this.filterForm.valid) {
      this.loading = true;
      this.currentPage = page;
      
      const { startDate, endDate } = this.filterForm.value;
      
      this.saleService.getSalesReport(startDate, endDate, page, this.pageSize).subscribe({
        next: (data) => {
          // Ordenar las ventas por fecha de forma descendente (más recientes primero)
          data.data.sort((a: any, b: any) => {
            return new Date(b.date).getTime() - new Date(a.date).getTime();
          });
          this.reportData = data;
          this.loading = false;
        },
        error: (error) => {
          console.error('Error loading report:', error);
          this.loading = false;
        }
      });
    }
  }

  onFilter() {
    this.loadReport(1);
  }

  nextPage() {
    if (this.reportData && this.currentPage < this.reportData.totalPages) {
      this.loadReport(this.currentPage + 1);
    }
  }

  previousPage() {
    if (this.currentPage > 1) {
      this.loadReport(this.currentPage - 1);
    }
  }

  getTotalRevenue(): number {
    if (!this.reportData?.data) return 0;
    return this.reportData.data.reduce((sum: number, sale: any) => sum + (sale.total || 0), 0);
  }

  viewDetails(saleId: string) {
    this.loadingDetails = true;
    this.showDetailsModal = true;
    
    this.saleService.getSaleDetails(saleId).subscribe({
      next: (details) => {
        this.selectedSale = details;
        this.loadingDetails = false;
      },
      error: (error) => {
        console.error('Error loading sale details:', error);
        this.loadingDetails = false;
        this.showDetailsModal = false;
      }
    });
  }

  closeDetailsModal() {
    this.showDetailsModal = false;
    this.selectedSale = null;
  }

  exportToExcel() {
    if (!this.reportData?.data || this.reportData.data.length === 0) {
      alert('No hay datos para exportar');
      return;
    }

    // Preparar datos para exportar
    const exportData = this.reportData.data.map((sale: any) => ({
      'Fecha': new Date(sale.date).toLocaleString(),
      'Total': sale.total,
      'Items': sale.itemsCount
    }));

    // Agregar fila de resumen
    exportData.push({
      'Fecha': 'TOTAL',
      'Total': this.getTotalRevenue(),
      'Items': ''
    });

    exportData.push({
      'Fecha': 'Promedio por Venta',
      'Total': this.reportData.totalRecords > 0 ? (this.getTotalRevenue() / this.reportData.totalRecords) : 0,
      'Items': ''
    });

    // Crear hoja de trabajo
    const worksheet = XLSX.utils.json_to_sheet(exportData);
    
    // Crear libro de trabajo
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Reporte de Ventas');
    
    // Generar nombre de archivo con fechas
    const { startDate, endDate } = this.filterForm.value;
    const fileName = `Reporte_Ventas_${startDate}_${endDate}.xlsx`;
    
    // Descargar archivo
    XLSX.writeFile(workbook, fileName);
  }
}
