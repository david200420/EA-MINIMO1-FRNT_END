import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IBusiness, ILocation } from '../../models/business';
import { BusinessService } from '../../services/business.service';

@Component({
    selector: 'app-business-management',
    standalone: true,
    imports: [CommonModule, FormsModule],
    templateUrl: './business-management.component.html',
    styleUrls: ['./business-management.component.css']
})
export class BusinessManagementComponent implements OnInit {
    businesses: IBusiness[] = [];
    loading = false;

    // Pagination
    currentPage = 1;
    pageSize = 10;
    totalBusinesses = 0;

    // Modals
    isCreateModalOpen = false;
    isEditModalOpen = false;
    isDeleteModalOpen = false;

    // Forms
    newBusiness: Partial<IBusiness> = {
        name: '',
        address: '',
        phone: '',
        email: ''
    };

    // Coordinates
    createLat: number | null = null;
    createLng: number | null = null;
    editLat: number | null = null;
    editLng: number | null = null;

    editingBusiness: IBusiness | null = null;
    deletingBusiness: IBusiness | null = null;

    constructor(private businessService: BusinessService) { }

    ngOnInit() {
        this.loadBusinesses();
    }

    loadBusinesses() {
        this.loading = true;
        const skip = (this.currentPage - 1) * this.pageSize;

        this.businessService.getAllBusinessesWithInactive(skip, this.pageSize).subscribe({
            next: (response) => {
                this.businesses = response.businesses;
                this.totalBusinesses = response.pagination.total;
                this.loading = false;
            },
            error: (error) => {
                console.error('Error loading businesses:', error);
                this.loading = false;
            }
        });
    }

    onPageChange(page: number) {
        this.currentPage = page;
        this.loadBusinesses();
    }

    get totalPages(): number {
        return Math.ceil(this.totalBusinesses / this.pageSize);
    }

    // Create
    openCreateModal() {
        this.newBusiness = { name: '', address: '', phone: '', email: '' }; // Reset form
        this.createLat = null;
        this.createLng = null;
        this.isCreateModalOpen = true;
    }

    closeCreateModal() {
        this.isCreateModalOpen = false;
    }

    createBusiness() {
        if (!this.newBusiness.name) return;

        // Ensure Lat/Lng are provided as they are required by backend model
        if (!this.createLat || !this.createLng) {
            alert('Latitude and Longitude are required.');
            return;
        }

        this.loading = true;

        // Add location
        this.newBusiness.location = {
            type: 'Point',
            coordinates: [this.createLng, this.createLat] // GeoJSON expects [lng, lat]
        };

        this.businessService.createBusiness(this.newBusiness).subscribe({
            next: (business) => {
                this.businesses.unshift(business); // Add to list (or reload)
                this.totalBusinesses++;
                this.closeCreateModal();
                this.loading = false;
                // Ideally reload to get proper ordering/pagination but this is immediate visual feedback
                this.loadBusinesses();
            },
            error: (error) => {
                console.error('Error creating business:', error);
                this.loading = false;
            }
        });
    }

    // Edit
    openEditModal(business: IBusiness) {
        this.editingBusiness = { ...business }; // copy
        // Extract coordinates if they exist
        if (business.location && business.location.coordinates && business.location.coordinates.length === 2) {
            this.editLng = business.location.coordinates[0];
            this.editLat = business.location.coordinates[1];
        } else {
            this.editLng = null;
            this.editLat = null;
        }
        this.isEditModalOpen = true;
    }

    closeEditModal() {
        this.isEditModalOpen = false;
        this.editingBusiness = null;
    }

    updateBusiness() {
        if (!this.editingBusiness || !this.editingBusiness._id) return;

        this.loading = true;
        const { _id, name, address, phone, email } = this.editingBusiness;

        // Only send updatable fields. Note: Backend might not support location update yet based on provided controller info.
        // But if it did, we would do this:
        const updatePayload: any = { name, address, phone, email };

        // Ideally checking backend capability before sending. Assuming we stick to provided controller limits for now.
        // If user wants location update, backend controller must be updated.


        this.businessService.updateBusiness(_id, updatePayload).subscribe({
            next: (updated) => {
                // Update in list
                const index = this.businesses.findIndex(b => b._id === updated._id);
                if (index !== -1) {
                    this.businesses[index] = updated;
                }
                this.closeEditModal();
                this.loading = false;
            },
            error: (error) => {
                console.error('Error updating business:', error);
                this.loading = false;
            }
        });
    }

    // Delete
    openDeleteModal(business: IBusiness) {
        this.deletingBusiness = business;
        this.isDeleteModalOpen = true;
    }

    closeDeleteModal() {
        this.isDeleteModalOpen = false;
        this.deletingBusiness = null;
    }

    deleteBusiness() {
        if (!this.deletingBusiness || !this.deletingBusiness._id) return;

        this.loading = true;
        this.businessService.deleteBusiness(this.deletingBusiness._id).subscribe({
            next: () => {
                // Remove from list
                this.businesses = this.businesses.filter(b => b._id !== this.deletingBusiness?._id);
                this.totalBusinesses--;
                this.closeDeleteModal();
                this.loading = false;
                this.loadBusinesses(); // Reload to fill page
            },
            error: (error) => {
                console.error('Error deleting business:', error);
                this.loading = false;
            }
        });
    }

    // Enable/Disable
    disableBusiness(business: IBusiness) {
        if (!business._id) return;

        this.businessService.disableBusiness(business._id).subscribe({
            next: (updated) => {
                const index = this.businesses.findIndex(b => b._id === updated._id);
                if (index !== -1) this.businesses[index] = updated;
            },
            error: (err) => console.error('Error disabling business:', err)
        });
    }

    enableBusiness(business: IBusiness) {
        if (!business._id) return;

        this.businessService.reactivateBusiness(business._id).subscribe({
            next: (updated) => {
                const index = this.businesses.findIndex(b => b._id === updated._id);
                if (index !== -1) this.businesses[index] = updated;
            },
            error: (err) => console.error('Error enabling business:', err)
        });
    }

    getShortId(id: string | undefined): string {
        if (!id) return '';
        return id.substring(id.length - 6);
    }
}
