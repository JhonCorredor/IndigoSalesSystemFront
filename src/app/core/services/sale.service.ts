import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { SaleRequest, PaginatedResponse, SaleDetails } from '../models/models';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class SaleService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/Sales`;

  registerSale(request: SaleRequest): Observable<{ message: string, saleId: string }> {
    return this.http.post<{ message: string, saleId: string }>(this.apiUrl, request);
  }

  getSalesReport(startDate: string, endDate: string, page: number, pageSize: number): Observable<PaginatedResponse<any>> {
    const params = new HttpParams()
      .set('startDate', startDate)
      .set('endDate', endDate)
      .set('page', page.toString())
      .set('pageSize', pageSize.toString());

    return this.http.get<PaginatedResponse<any>>(`${this.apiUrl}/report`, { params });
  }

  getSaleDetails(saleId: string): Observable<SaleDetails> {
    return this.http.get<SaleDetails>(`${this.apiUrl}/${saleId}`);
  }
}