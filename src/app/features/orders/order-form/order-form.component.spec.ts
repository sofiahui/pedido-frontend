import { TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { CatalogService } from '../../../shared/services/catalog.service';
import { CreateOrderRequest } from '../../../shared/models/order.model';
import { Product } from '../../../shared/models/product.model';
import { OrderFormComponent } from './order-form.component';

const product = (id: number, name: string, active = true): Product => ({
  id,
  name,
  description: null,
  price: 1000,
  stock: 5,
  active,
  createdAt: '',
  updatedAt: '',
});

describe('OrderFormComponent', () => {
  function render(list: CatalogService['list']) {
    TestBed.configureTestingModule({
      imports: [OrderFormComponent],
      providers: [{ provide: CatalogService, useValue: { list } }],
    });
    const fixture = TestBed.createComponent(OrderFormComponent);
    fixture.detectChanges();
    return fixture;
  }

  it('ofrece los productos activos del catálogo y envía el ID elegido', () => {
    const fixture = render(() => of([product(7, 'Pizza'), product(8, 'Descontinuado', false)]));
    let sent: CreateOrderRequest | undefined;
    fixture.componentInstance.submitted.subscribe((request) => (sent = request));
    const element: HTMLElement = fixture.nativeElement;

    const select = element.querySelector('select') as HTMLSelectElement;
    const labels = Array.from(select.options).map((option) => option.textContent?.trim());
    expect(labels.length).toBe(2); // "Elige…" + Pizza
    expect(labels[1]).toContain('Pizza');

    select.selectedIndex = 1;
    select.dispatchEvent(new Event('change'));
    element.querySelector('form')!.dispatchEvent(new Event('submit'));

    expect(sent).toEqual({ items: [{ productId: 7, quantity: 1 }] });
  });

  it('avisa si el catálogo no se puede cargar', () => {
    const fixture = render(() => throwError(() => new Error('sin conexión')));

    expect(fixture.nativeElement.textContent).toContain('No se pudo cargar el catálogo');
  });
});
