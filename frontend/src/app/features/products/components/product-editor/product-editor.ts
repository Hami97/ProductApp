import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';

import { ProductMode } from '../../models/product-mode.type';

@Component({
  selector: 'app-product-editor',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './product-editor.html',
  styleUrl: './product-editor.css',
})
export class ProductEditorComponent {
  @Input({ required: true }) mode!: ProductMode;
  @Input({ required: true }) form!: FormGroup;
  @Input({ required: true }) isSaving = false;
  @Input({ required: true }) editingProductId: number | null = null;
  @Input({ required: true }) title = '';
  @Input({ required: true }) hint = '';
  @Input({ required: true }) submitLabel = '';

  @Output() submitRequested = new EventEmitter<void>();
  @Output() cancelRequested = new EventEmitter<void>();

  protected get selectedProductName(): string {
    return this.form.getRawValue().productName || 'No product selected';
  }
}
