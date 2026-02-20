import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SaleService } from '../../../core/services/sale.service';

@Component({
  selector: 'app-sales-report',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './sales-report.html'
})
export class SalesReportComponent implements OnInit {
  startDate: string = new Date(new Date().setDate(new Date().getDate() - 30)).toISOString().split('T')[0];
  endDate: string = new Date().toISOString().split('T')[0];
  
  reportData: any[] = [];
  currentPage = 1;
  totalPages = 1;
  pageSize = 10;

  // Inyectamos el SaleService en lugar de HttpClient
  private saleService = inject(SaleService);

  ngOnInit() {
    this.loadReport(1);
  }

  loadReport(page: number) {
    // Uso limpio y tipado del servicio
    this.saleService.getSalesReport(this.startDate, this.endDate, page, this.pageSize)
      .subscribe({
        next: (res) => {
          this.reportData = res.data;
          this.currentPage = res.page;
          this.totalPages = res.totalPages;
        },
        error: (err) => {
          console.error('Error cargando el reporte', err);
        }
      });
  }
}