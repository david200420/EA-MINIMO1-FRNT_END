import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { IBusiness, BusinessResponse } from '../models/business';

@Injectable({
    providedIn: 'root'
})
export class BusinessService {
    private apiUrl = 'http://localhost:3000/api/business';

    constructor(private http: HttpClient) { }

    getAllBusinesses(skip: number = 0, limit: number = 10): Observable<BusinessResponse> {
        const params = new HttpParams()
            .set('skip', skip.toString())
            .set('limit', limit.toString());
        return this.http.get<BusinessResponse>(this.apiUrl, { params });
    }

    getAllBusinessesWithInactive(skip: number = 0, limit: number = 10): Observable<BusinessResponse> {
        const params = new HttpParams()
            .set('skip', skip.toString())
            .set('limit', limit.toString());
        return this.http.get<BusinessResponse>(`${this.apiUrl}/all/inactive-included`, { params });
    }

    getBusinessById(id: string): Observable<IBusiness> {
        return this.http.get<IBusiness>(`${this.apiUrl}/${id}`);
    }

    createBusiness(business: Partial<IBusiness>): Observable<IBusiness> {
        return this.http.post<IBusiness>(this.apiUrl, business);
    }

    updateBusiness(id: string, business: Partial<IBusiness>): Observable<IBusiness> {
        return this.http.put<IBusiness>(`${this.apiUrl}/${id}`, business);
    }

    disableBusiness(id: string): Observable<IBusiness> {
        return this.http.patch<IBusiness>(`${this.apiUrl}/${id}/disable`, {});
    }

    reactivateBusiness(id: string): Observable<IBusiness> {
        return this.http.patch<IBusiness>(`${this.apiUrl}/${id}/reactivate`, {});
    }

    deleteBusiness(id: string): Observable<IBusiness> {
        return this.http.delete<IBusiness>(`${this.apiUrl}/hard/${id}`);
    }

    assignManager(userId: string, businessId: string): Observable<any> {
        return this.http.post(`${this.apiUrl}/assign-manager`, { userId, businessId });
    }
}
