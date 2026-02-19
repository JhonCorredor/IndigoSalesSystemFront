import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ProductService } from '../../core/services/product.service';
import { Product } from '../../core/models/models';

@Component({
  selector: 'app-products',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './products.component.html',
  styleUrl: './products.component.scss'
})
export class ProductsComponent implements OnInit {
  private productService = inject(ProductService);
  private fb = inject(FormBuilder);

  products: Product[] = [];
  productForm: FormGroup;
  showModal = false;
  editingProduct: Product | null = null;
  loading = false;
  imagePreview: string | null = null;
  submitting = false;
  successMessage = '';
  errorMessage = '';

  constructor() {
    this.productForm = this.fb.group({
      name: ['', [Validators.required]],
      price: [0, [Validators.required, Validators.min(0)]],
      stock: [0, [Validators.required, Validators.min(0)]],
      imageUrl: ['']
    });
  }

  ngOnInit() {
    this.loadProducts();
  }

  loadProducts() {
    this.loading = true;
    this.productService.getProducts().subscribe({
      next: (products) => {
        this.products = products;
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading products:', error);
        this.loading = false;
      }
    });
  }

  openCreateModal() {
    this.editingProduct = null;
    this.productForm.reset({ name: '', price: 0, stock: 0, imageUrl: '' });
    this.imagePreview = null;
    this.showModal = true;
  }

  openEditModal(product: Product) {
    this.editingProduct = product;
    this.productForm.patchValue(product);
    this.imagePreview = product.imageUrl || null;
    this.showModal = true;
  }

  closeModal() {
    this.showModal = false;
    this.editingProduct = null;
    this.productForm.reset();
    this.imagePreview = null;
  }

  onSubmit() {
    if (this.productForm.valid) {
      this.submitting = true;
      this.errorMessage = '';
      const productData = this.productForm.value;

      if (this.editingProduct) {
        this.productService.updateProduct(this.editingProduct.id, productData).subscribe({
          next: () => {
            this.submitting = false;
            this.successMessage = 'Producto actualizado exitosamente';
            setTimeout(() => this.successMessage = '', 3000);
            this.loadProducts();
            this.closeModal();
          },
          error: (error) => {
            this.submitting = false;
            this.errorMessage = error.error?.message || 'Error al actualizar el producto';
            console.error('Error updating product:', error);
          }
        });
      } else {
        this.productService.createProduct(productData).subscribe({
          next: () => {
            this.submitting = false;
            this.successMessage = 'Producto creado exitosamente';
            setTimeout(() => this.successMessage = '', 3000);
            this.loadProducts();
            this.closeModal();
          },
          error: (error) => {
            this.submitting = false;
            this.errorMessage = error.error?.message || 'Error al crear el producto';
            console.error('Error creating product:', error);
          }
        });
      }
    }
  }

  onImageSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.imagePreview = e.target.result;
        this.productForm.patchValue({ imageUrl: e.target.result });
      };
      reader.readAsDataURL(file);
    }
  }

  deleteProduct(id: string) {
    if (confirm('¿Está seguro de eliminar este producto?')) {
      this.loading = true;
      this.productService.deleteProduct(id).subscribe({
        next: () => {
          this.loading = false;
          this.successMessage = 'Producto eliminado exitosamente';
          setTimeout(() => this.successMessage = '', 3000);
          this.loadProducts();
        },
        error: (error) => {
          this.loading = false;
          this.errorMessage = error.error?.message || 'Error al eliminar el producto';
          setTimeout(() => this.errorMessage = '', 3000);
          console.error('Error deleting product:', error);
        }
      });
    }
  }
}
