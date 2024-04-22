import { Component, computed, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

interface Item {
  sku: string;
  name: string;
  qty: number;
  reorderAt: number;
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
})
export class AppComponent {
  readonly items = signal<Item[]>([
    { sku: 'WID-01', name: 'Widgets', qty: 40, reorderAt: 15 },
    { sku: 'GEA-02', name: 'Gears', qty: 12, reorderAt: 20 },
    { sku: 'BEL-03', name: 'Belts', qty: 6, reorderAt: 5 },
  ]);
  readonly lowOnly = signal(false);

  readonly low = computed(() => this.items().filter(item => item.qty <= item.reorderAt));
  readonly rows = computed(() => (this.lowOnly() ? this.low() : this.items()));
  readonly units = computed(() => this.items().reduce((sum, item) => sum + item.qty, 0));

  draft = { sku: '', name: '', reorderAt: 5 };
  error = '';

  adjust(sku: string, change: number) {
    this.items.update(items =>
      items.map(item => (item.sku === sku ? { ...item, qty: Math.max(0, item.qty + change) } : item)),
    );
  }

  add() {
    const sku = this.draft.sku.trim().toUpperCase();
    const name = this.draft.name.trim();
    if (!sku || !name) {
      this.error = 'Enter a SKU and a name.';
      return;
    }
    if (this.items().some(item => item.sku === sku)) {
      this.error = `${sku} already exists.`;
      return;
    }
    this.items.update(items => [...items, { sku, name, qty: 0, reorderAt: this.draft.reorderAt || 0 }]);
    this.draft = { sku: '', name: '', reorderAt: 5 };
    this.error = '';
  }
}
