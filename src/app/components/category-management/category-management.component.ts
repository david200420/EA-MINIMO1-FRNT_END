import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CategoryService } from '../../services/category.service';
import { Category } from '../../models/category';

@Component({
  selector: 'app-category-management',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './category-management.component.html',
  styleUrls: ['./category-management.component.css']
})
export class CategoryManagementComponent implements OnInit {
  categories: Category[] = [];
  filteredCategories: Category[] = [];
  loading = false;
  
  // Paginación
  currentPage = 1;
  itemsPerPage = 10;
  totalPages = 0;
  totalItems = 0;
  
  // Búsqueda y filtros
  searchTerm = '';
  statusFilter: 'all' | 'active' | 'inactive' = 'all';
  
  // Modales
  isCreateModalOpen = false;
  isEditModalOpen = false;
  isDeleteModalOpen = false;
  
  // Datos de formularios
  newCategory = { name: '', description: '' };
  editingCategory: Category | null = null;
  deletingCategory: Category | null = null;
  
  // Stats
  categoryStats = {
    total: 0,
    active: 0,
    inactive: 0
  };

  constructor(private categoryService: CategoryService) {}

  ngOnInit() {
    this.loadCategories();
    this.calculateStats();
  }

  loadCategories() {
    this.loading = true;
    this.categoryService.getCategories(this.currentPage, this.itemsPerPage).subscribe({
      next: (response) => {
        this.categories = response.data;
        this.filteredCategories = [...this.categories];
        this.totalPages = response.pagination.totalPages;
        this.totalItems = response.pagination.totalItems;
        this.calculateStats();
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading categories', error);
        this.loading = false;
      }
    });
  }

  calculateStats() {
    this.categoryStats.total = this.categories.length;
    this.categoryStats.active = this.categories.filter(c => c.active).length;
    this.categoryStats.inactive = this.categories.filter(c => !c.active).length;
  }

  applyFilters() {
    let filtered = this.categories;
    
    // Filtro por búsqueda
    if (this.searchTerm) {
      const term = this.searchTerm.toLowerCase();
      filtered = filtered.filter(category => 
        category.name.toLowerCase().includes(term) ||
        category.description.toLowerCase().includes(term)
      );
    }
    
    // Filtro por estado
    if (this.statusFilter !== 'all') {
      filtered = filtered.filter(category => 
        this.statusFilter === 'active' ? category.active : !category.active
      );
    }
    
    this.filteredCategories = filtered;
  }

  onPageChange(page: number) {
    this.currentPage = page;
    this.loadCategories();
  }

  // Modal handlers
  openCreateModal() {
    this.newCategory = { name: '', description: '' };
    this.isCreateModalOpen = true;
  }

  closeCreateModal() {
    this.isCreateModalOpen = false;
  }

  openEditModal(category: Category) {
    this.editingCategory = { ...category };
    this.isEditModalOpen = true;
  }

  closeEditModal() {
    this.isEditModalOpen = false;
    this.editingCategory = null;
  }

  openDeleteModal(category: Category) {
    this.deletingCategory = category;
    this.isDeleteModalOpen = true;
  }

  closeDeleteModal() {
    this.isDeleteModalOpen = false;
    this.deletingCategory = null;
  }

  // CRUD Operations
  createCategory() {
    if (!this.newCategory.name.trim()) return;
    
    this.loading = true;
    this.categoryService.createCategory(this.newCategory).subscribe({
      next: (response) => {
        this.loadCategories();
        this.closeCreateModal();
        this.loading = false;
      },
      error: (error) => {
        console.error('Error creating category', error);
        this.loading = false;
      }
    });
  }

  updateCategory() {
    if (!this.editingCategory?.name.trim()) return;
    
    this.loading = true;
    this.categoryService.updateCategory(this.editingCategory._id, {
      name: this.editingCategory.name,
      description: this.editingCategory.description
    }).subscribe({
      next: (response) => {
        this.loadCategories();
        this.closeEditModal();
        this.loading = false;
      },
      error: (error) => {
        console.error('Error updating category', error);
        this.loading = false;
      }
    });
  }

  enableCategory(category: Category) {
    this.categoryService.enableCategory(category._id).subscribe({
      next: (response) => {
        this.loadCategories();
      },
      error: (error) => console.error('Error enabling category', error)
    });
  }

  disableCategory(category: Category) {
    this.categoryService.disableCategory(category._id).subscribe({
      next: (response) => {
        this.loadCategories();
      },
      error: (error) => console.error('Error disabling category', error)
    });
  }

  deleteCategory() {
    if (!this.deletingCategory) return;
    
    this.loading = true;
    this.categoryService.deleteCategory(this.deletingCategory._id).subscribe({
      next: (response) => {
        this.loadCategories();
        this.closeDeleteModal();
        this.loading = false;
      },
      error: (error) => {
        console.error('Error deleting category', error);
        this.loading = false;
      }
    });
  }

  // Helper methods
  getShortId(id: string): string {
    return id.substring(0, 8);
  }

  get visibleCategories() {
    const startIndex = (this.currentPage - 1) * this.itemsPerPage;
    const endIndex = startIndex + this.itemsPerPage;
    return this.filteredCategories.slice(startIndex, endIndex);
  }

  get paginationInfo() {
    const start = (this.currentPage - 1) * this.itemsPerPage + 1;
    const end = Math.min(this.currentPage * this.itemsPerPage, this.filteredCategories.length);
    return `Showing ${start}-${end} of ${this.filteredCategories.length} categories`;
  }
}