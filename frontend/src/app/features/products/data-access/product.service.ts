import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { map, Observable, timeout } from 'rxjs';

import { environment } from '../../../../environments/environment';
import { Product } from '../models/product.model';

@Injectable({
  providedIn: 'root',
})
export class ProductService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = environment.apiBaseUrl + '/Product';

  getProducts(): Observable<Product[]> {
    return this.http.get(this.apiUrl, { responseType: 'text' }).pipe(
      map((response) => {
        if (!response.trim()) {
          return [];
        }

        const parsed = JSON.parse(response) as Product[];
        return Array.isArray(parsed) ? parsed : [];
      }),
    );
  }

  addProduct(product: Product): Observable<Product> {
    return this.http.post<Product>(this.apiUrl + '/AddProduct', product);
  }

  updateProduct(id: number, product: Product): Observable<Product> {
    return this.http.put<Product>(this.apiUrl + '/UpdateProduct/' + id, product);
  }

  deleteProduct(id: number): Observable<void> {
    return this.http.delete<void>(this.apiUrl + '/DeleteProduct/' + id).pipe(
      timeout(10000),
      map(() => undefined),
    );
  }
}
