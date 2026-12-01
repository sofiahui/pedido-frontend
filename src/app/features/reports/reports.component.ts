import { DatePipe, DecimalPipe, KeyValuePipe } from '@angular/common';
import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { EMPTY, catchError, switchMap, timer } from 'rxjs';
import { KpiReport } from '../../shared/models/streaming.model';
import { StreamingService } from '../../shared/services/streaming.service';

const REFRESH_MS = 3000;

/** KPIs calculados a partir del tópico orders.events. Se refresca solo cada pocos segundos. */
@Component({
  selector: 'app-reports',
  standalone: true,
  imports: [DatePipe, DecimalPipe, KeyValuePipe],
  templateUrl: './reports.component.html',
  styleUrl: './reports.component.scss',
})
export class ReportsComponent implements OnInit {
  private readonly streaming = inject(StreamingService);
  private readonly destroyRef = inject(DestroyRef);

  readonly report = signal<KpiReport | null>(null);
  readonly error = signal<string | null>(null);

  /** Mantiene el orden del flujo del pedido en lugar del orden alfabético. */
  readonly keepOrder = (): number => 0;

  ngOnInit(): void {
    timer(0, REFRESH_MS)
      .pipe(
        switchMap(() =>
          this.streaming.kpis().pipe(
            catchError(() => {
              this.error.set('No se pudo consultar el servicio de reportes.');
              return EMPTY;
            }),
          ),
        ),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((report) => {
        this.error.set(null);
        this.report.set(report);
      });
  }
}
