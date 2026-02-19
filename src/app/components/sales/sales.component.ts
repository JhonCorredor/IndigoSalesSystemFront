import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, FormArray } from '@angular/forms';
import { ProductService } from '../../core/services/product.service';
import { SaleService } from '../../core/services/sale.service';
import { Product } from '../../core/models/models';

@Component({
  selector: 'app-sales',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './sales.component.html',
  styleUrl: './sales.component.scss'
})
export class SalesComponent implements OnInit {
  private productService = inject(ProductService);
  private saleService = inject(SaleService);
  private fb = inject(FormBuilder);

  products: Product[] = [];
  saleForm: FormGroup;
  addItemForm: FormGroup;
  loading = false;
  successMessage = '';
  errorMessage = '';

  constructor() {
    this.saleForm = this.fb.group({
      items: this.fb.array([])
    });
    this.addItemForm = this.fb.group({
      productId: ['', Validators.required],
      quantity: [1, [Validators.required, Validators.min(1)]]
    });
  }

  ngOnInit() {
    this.loadProducts();
  }

  get items(): FormArray {
    return this.saleForm.get('items') as FormArray;
  }

  loadProducts() {
    this.productService.getProducts().subscribe({
      next: (products) => {
        this.products = products;
      },
      error: (error) => console.error('Error loading products:', error)
    });
  }

  addItemToCart() {
    if (this.addItemForm.valid) {
      const productId = this.addItemForm.value.productId;
      const quantity = this.addItemForm.value.quantity;
      const product = this.products.find(p => p.id === productId);
      
      if (!product) {
        this.errorMessage = 'Producto no encontrado';
        return;
      }
      
      if (product.stock === 0) {
        this.errorMessage = `El producto "${product.name}" no tiene stock disponible`;
        setTimeout(() => this.errorMessage = '', 3000);
        return;
      }
      
      // Verificar si el producto ya está en el carrito
      const existingItem = this.items.controls.find(
        control => control.get('productId')?.value === productId
      );
      
      if (existingItem) {
        // Si ya existe, sumar la cantidad
        const currentQty = existingItem.get('quantity')?.value || 0;
        const newQty = currentQty + quantity;
        
        if (newQty > product.stock) {
          this.errorMessage = `Stock insuficiente para "${product.name}". Stock disponible: ${product.stock}, en carrito: ${currentQty}`;
          setTimeout(() => this.errorMessage = '', 3000);
          return;
        }
        
        existingItem.patchValue({ quantity: newQty });
      } else {
        // Validar stock antes de agregar
        if (quantity > product.stock) {
          this.errorMessage = `Stock insuficiente para "${product.name}". Stock disponible: ${product.stock}`;
          setTimeout(() => this.errorMessage = '', 3000);
          return;
        }
        
        // Si no existe, agregar nuevo item
        const newItem = this.fb.group({
          productId: [productId, Validators.required],
          quantity: [quantity, [Validators.required, Validators.min(1)]]
        });
        this.items.push(newItem);
      }
      
      // Limpiar mensaje de error y resetear el formulario
      this.errorMessage = '';
      this.addItemForm.reset({ productId: '', quantity: 1 });
    }
  }

  getAvailableProductsForAdd(): Product[] {
    const selectedProductIds = this.items.controls
      .map(control => control.get('productId')?.value)
      .filter(id => id);
    
    return this.products.filter(p => !selectedProductIds.includes(p.id));
  }

  removeItem(index: number) {
    this.items.removeAt(index);
  }

  getProductName(productId: string): string {
    const product = this.products.find(p => p.id === productId);
    return product ? product.name : '';
  }

  getProductPrice(productId: string): number {
    const product = this.products.find(p => p.id === productId);
    return product ? product.price : 0;
  }

  getProductStock(productId: string): number {
    const product = this.products.find(p => p.id === productId);
    return product ? product.stock : 0;
  }



  getItemTotal(index: number): number {
    const item = this.items.at(index).value;
    return this.getProductPrice(item.productId) * item.quantity;
  }

  getTotal(): number {
    return this.items.controls.reduce((total, control, index) => {
      return total + this.getItemTotal(index);
    }, 0);
  }

  onSubmit() {
    if (this.saleForm.valid && this.items.length > 0) {
      this.loading = true;
      this.successMessage = '';
      this.errorMessage = '';

      const saleRequest = {
        items: this.items.value
      };

      this.saleService.registerSale(saleRequest).subscribe({
        next: (response) => {
          this.loading = false;
          this.successMessage = 'Venta registrada exitosamente';
          this.items.clear();
          this.addItemForm.reset({ productId: '', quantity: 1 });
          this.loadProducts();
        },
        error: (error) => {
          this.loading = false;
          this.errorMessage = error.error?.message || 'Error al registrar la venta';
          console.error('Error registering sale:', error);
        }
      });
    }
  }
}
