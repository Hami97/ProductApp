import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

import { ProductEditorComponent } from '../../components/product-editor/product-editor';
import { ProductInventoryComponent } from '../../components/product-inventory/product-inventory';
import { ProductService } from '../../data-access/product.service';
import { ProductMode } from '../../models/product-mode.type';
import { Product } from '../../models/product.model';

@Component({
  selector: 'app-products-page',
  imports: [CommonModule, ReactiveFormsModule, ProductEditorComponent, ProductInventoryComponent],
  templateUrl: './products-page.html',
  styleUrl: './products-page.css',
})
export class ProductsPage {
  private readonly formBuilder = inject(FormBuilder);
  private readonly productService = inject(ProductService);

  protected readonly productForm = this.formBuilder.nonNullable.group({
    productName: ['', Validators.required],
    productPrice: [0, [Validators.required, Validators.min(0)]],
    productDescription: ['', Validators.required],
    productCategory: [''],
    isExpire: [false],
    dateTime: [new Date().toISOString().slice(0, 16), Validators.required],
  });

  protected products: Product[] = [];
  protected isLoading = false;
  protected isSaving = false;
  protected editingProductId: number | null = null;
  protected selectedMode: ProductMode = 'create';
  protected errorMessage = '';
  protected successMessage = '';

  constructor() {
    this.loadProducts();
  }

  protected get totalProducts(): number {
    return this.products.length;
  }

  protected get expiredProducts(): number {
    return this.products.filter((product) => product.isExpire).length;
  }

  protected get activeProducts(): number {
    return this.products.length - this.expiredProducts;
  }

  protected get categoriesCount(): number {
    return new Set(
      this.products
        .map((product) => product.productCategory?.trim())
        .filter((category): category is string => !!category),
    ).size;
  }

  protected get editorTitle(): string {
    if (this.selectedMode === 'update') {
      return 'Update Product';
    }

    if (this.selectedMode === 'delete') {
      return 'Delete Product';
    }

    return 'Add Product';
  }

  protected get editorHint(): string {
    if (this.selectedMode === 'update' && this.editingProductId === null) {
      return 'Choose a product from the table and click Edit to load it here.';
    }

    if (this.selectedMode === 'delete' && this.editingProductId === null) {
      return 'Choose a product from the table and click Delete to prepare it for removal.';
    }

    if (this.selectedMode === 'delete') {
      return 'Review the selected product below and confirm deletion.';
    }

    return 'Fill in the fields below and submit the form.';
  }

  protected get submitLabel(): string {
    if (this.isSaving) {
      if (this.selectedMode === 'delete') {
        return 'Deleting...';
      }

      return 'Saving...';
    }

    if (this.selectedMode === 'update') {
      return 'Update product';
    }

    if (this.selectedMode === 'delete') {
      return 'Delete product';
    }

    return 'Add product';
  }

  protected loadProducts(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.productService.getProducts().subscribe({
      next: (products) => {
        this.products = products;
        this.isLoading = false;
      },
      error: (error) => {
        this.products = [];
        this.isLoading = false;
        this.errorMessage = this.getErrorMessage(error, 'Could not load products.');
      },
    });
  }

  protected setMode(mode: ProductMode): void {
    if (mode === 'create') {
      this.cancelEdit();
      return;
    }

    this.resetEditor(mode);
    this.loadProducts();
  }

  protected submit(): void {
    if (this.selectedMode === 'delete') {
      this.deleteSelectedProduct();
      return;
    }

    if (this.selectedMode === 'update' && this.editingProductId === null) {
      this.errorMessage = 'Select a product from the table before updating.';
      return;
    }

    if (this.productForm.invalid) {
      this.productForm.markAllAsTouched();
      return;
    }

    this.isSaving = true;
    this.errorMessage = '';
    this.successMessage = '';

    const request = this.toProductRequest();
    const action =
      this.editingProductId === null
        ? this.productService.addProduct(request)
        : this.productService.updateProduct(this.editingProductId, request);

    action.subscribe({
      next: (product) => {
        this.isSaving = false;
        this.successMessage = this.selectedMode === 'update'
          ? 'Product updated successfully.'
          : 'Product added successfully.';
        this.upsertLocalProduct(product);
        this.loadProducts();
        this.cancelEdit();
      },
      error: (error) => {
        this.isSaving = false;
        this.errorMessage = this.getErrorMessage(error, 'Could not save product.');
      },
    });
  }

  protected editProduct(product: Product): void {
    this.selectedMode = 'update';
    this.loadProductIntoEditor(product);
  }

  protected deleteProduct(product: Product): void {
    this.selectedMode = 'delete';
    this.loadProductIntoEditor(product);
  }

  protected cancelEdit(): void {
    this.resetEditor('create');
  }

  private deleteSelectedProduct(): void {
    if (this.editingProductId === null) {
      this.errorMessage = 'Select a product from the table before deleting.';
      return;
    }

    const deletedProductId = this.editingProductId;
    const previousProducts = this.products;
    const productToDelete = this.products.find((product) => product.productId === deletedProductId);
    const previousFormState = this.productForm.getRawValue();
    const previousMode = this.selectedMode;

    this.errorMessage = '';
    this.successMessage = '';
    this.products = this.products.filter((product) => product.productId !== deletedProductId);
    this.cancelEdit();
    this.successMessage = 'Deleting product...';

    this.productService.deleteProduct(deletedProductId).subscribe({
      next: () => {
        this.successMessage = 'Product deleted successfully.';
        this.loadProducts();
      },
      error: (error) => {
        this.products = previousProducts;
        if (productToDelete) {
          this.selectedMode = previousMode;
          this.editingProductId = deletedProductId;
          this.productForm.setValue(previousFormState);
        } else {
          this.selectedMode = previousMode;
        }
        this.errorMessage = this.getErrorMessage(error, 'Could not delete product.');
      },
    });
  }

  private loadProductIntoEditor(product: Product): void {
    this.editingProductId = product.productId ?? null;
    this.errorMessage = '';
    this.successMessage = '';
    this.productForm.setValue({
      productName: product.productName,
      productPrice: product.productPrice,
      productDescription: product.productDescription,
      productCategory: product.productCategory ?? '',
      isExpire: product.isExpire,
      dateTime: this.toDateTimeLocalValue(product.dateTime),
    });
  }

  private resetEditor(mode: ProductMode): void {
    this.selectedMode = mode;
    this.editingProductId = null;
    this.productForm.reset({
      productName: '',
      productPrice: 0,
      productDescription: '',
      productCategory: '',
      isExpire: false,
      dateTime: new Date().toISOString().slice(0, 16),
    });
  }

  private upsertLocalProduct(product: Product): void {
    const index = this.products.findIndex((item) => item.productId === product.productId);

    if (index === -1) {
      this.products = [product, ...this.products];
      return;
    }

    this.products = this.products.map((item) =>
      item.productId === product.productId ? product : item,
    );
  }

  private toProductRequest(): Product {
    const formValue = this.productForm.getRawValue();

    return {
      productName: formValue.productName,
      productPrice: Number(formValue.productPrice),
      productDescription: formValue.productDescription,
      productCategory: formValue.productCategory || undefined,
      isExpire: formValue.isExpire,
      dateTime: new Date(formValue.dateTime).toISOString(),
    };
  }

  private toDateTimeLocalValue(value: string): string {
    const date = new Date(value);
    const offset = date.getTimezoneOffset();
    const localDate = new Date(date.getTime() - offset * 60000);
    return localDate.toISOString().slice(0, 16);
  }

  private getErrorMessage(error: { error?: unknown; message?: string }, fallback: string): string {
    if (typeof error.error === 'string' && error.error.trim()) {
      return error.error;
    }

    return error.message || fallback;
  }
}
