import { DatePipe } from '@angular/common';
import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { EMPTY, catchError, switchMap, timer } from 'rxjs';
import { AuditFilters, AuditRecord } from '../../shared/models/streaming.model';
import { StreamingService } from '../../shared/services/streaming.service';

const REFRESH_MS = 4000;

/** Línea de tiempo de auditoría (solo lectura), alimentada por el tópico audit.timeline. */
@Component({
  selector: 'app-audit',
  standalone: true,
  imports: [DatePipe, ReactiveFormsModule],
  templateUrl: './audit.component.html',
  styleUrl: './audit.component.scss',
})
export class AuditComponent implements OnInit {
  private readonly streaming = inject(StreamingService);
  private readonly destroyRef = inject(DestroyRef);

  readonly filters = inject(FormBuilder).nonNullable.group({
    orderId: '',
    actor: '',
    action: '',
    from: '',
    to: '',
  });

  readonly actions = ['OrderCreated', 'OrderAccepted', 'OrderPreparing', 'OrderDispatched', 'OrderDelivered', 'OrderCancelled'];
  readonly records = signal<AuditRecord[]>([]);
  readonly error = signal<string | null>(null);

  ngOnInit(): void {
    timer(0, REFRESH_MS)
      .pipe(
        switchMap(() =>
          this.streaming.auditEvents(this.filters.getRawValue() as AuditFilters).pipe(
            catchError(() => {
              this.error.set('No se pudo consultar la auditoría.');
              return EMPTY;
            }),
          ),
        ),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((records) => {
        this.error.set(null);
        this.records.set(records);
      });
  }

  clear(): void {
    this.filters.reset();
  }
}
