import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuditFilters, AuditRecord, KpiReport } from '../models/streaming.model';

@Injectable({ providedIn: 'root' })
export class StreamingService {
  private readonly http = inject(HttpClient);

  kpis(): Observable<KpiReport> {
    return this.http.get<KpiReport>(`${environment.apiBaseUrl}/api/report/kpis`);
  }

  auditEvents(filters: AuditFilters): Observable<AuditRecord[]> {
    let params = new HttpParams();
    for (const [key, value] of Object.entries(filters)) {
      if (value) {
        // El backend espera fechas ISO-8601; el input datetime-local entrega hora local sin zona.
        const text = key === 'from' || key === 'to' ? new Date(value).toISOString() : value;
        params = params.set(key, text);
      }
    }
    return this.http.get<AuditRecord[]>(`${environment.apiBaseUrl}/api/audit/events`, { params });
  }
}
