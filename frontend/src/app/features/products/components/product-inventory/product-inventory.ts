import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';

import { Product } from '../../models/product.model';

@Component({
  selector: 'app-product-inventory',
  imports: [CommonModule],
  templateUrl: './product-inventory.html',
  styleUrl: './product-inventory.css',
})
export class ProductInventoryComponent {
  @Input({ required: true }) products: Product[] = [];
  @Input({ required: true }) isLoading = false;

  @Output() editRequested = new EventEmitter<Product>();
  @Output() deleteRequested = new EventEmitter<Product>();
}
