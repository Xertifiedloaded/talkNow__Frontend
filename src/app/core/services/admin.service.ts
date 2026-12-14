
import { Injectable, inject } from '@angular/core';
import { ApiService } from './api.service';
import { AdminUser, UserDirectoryResponse } from '../models';


@Injectable({ providedIn: 'root' })
export class AdminService {
  private readonly api = inject(ApiService);

  runModeration() {
    return this.api.post<{ moderation: unknown }>(
      '/admin/moderation/run',
    );
  }

  getUsers(params: {
    page: number;
    limit: number;
    search?: string;
    role?: string;
    status?: string;
  }) {
    const query = new URLSearchParams({
      page: String(params.page),
      limit: String(params.limit),
    });

    if (params.search) {
      query.set('search', params.search);
    }

    if (params.role) {
      query.set('role', params.role);
    }

    if (params.status) {
      query.set('status', params.status);
    }

    return this.api.get<UserDirectoryResponse>(
      `/admin/users?${query.toString()}`,
    );
  }

  updateUserRole(userId: string, role: 'admin' | 'member') {
    return this.api.patch<{
      message: string;
      user: AdminUser;
    }>(
      `/admin/users/${encodeURIComponent(userId)}/role`,
      { role },
    );
  }
}
