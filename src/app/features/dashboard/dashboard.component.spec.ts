import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { AuthService } from '../../core/auth/auth.service';
import { Order, OrderStatus } from '../../shared/models/order.model';
import { OrdersService } from '../../shared/services/orders.service';
import { DashboardComponent } from './dashboard.component';

const order = (id: number, status: OrderStatus, total: number): Order => ({
  id,
  customerId: 'cliente',
  status,
  total,
  createdAt: `2026-12-${String(id).padStart(2, '0')}T10:00:00Z`,
  updatedAt: '',
  deliveredAt: null,
  items: [],
});

describe('DashboardComponent', () => {
  function render(orders: Order[]) {
    TestBed.configureTestingModule({
      imports: [DashboardComponent],
      providers: [
        provideRouter([]),
        { provide: OrdersService, useValue: { list: () => of(orders) } },
        { provide: AuthService, useValue: { hasRole: () => true, displayName: 'Prueba' } },
      ],
    });
    const fixture = TestBed.createComponent(DashboardComponent);
    fixture.detectChanges();
    return fixture;
  }

  it('la actividad reciente muestra los pedidos más nuevos primero', () => {
    // La API los entrega del más antiguo al más nuevo.
    const orders = [1, 2, 3, 4, 5, 6, 7].map((id) => order(id, 'CREADO', 100));
    const fixture = render(orders);

    const ids = Array.from<HTMLElement>(fixture.nativeElement.querySelectorAll('.order-id')).map((e) =>
      e.textContent?.trim(),
    );

    expect(ids).toEqual(['#7', '#6', '#5', '#4', '#3']);
  });

  it('las ventas acumuladas no incluyen pedidos cancelados', () => {
    const fixture = render([order(1, 'ENTREGADO', 1000), order(2, 'CANCELADO', 500), order(3, 'CREADO', 200)]);

    expect(fixture.componentInstance.totalSales()).toBe(1200);
  });
});
