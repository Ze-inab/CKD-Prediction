import api from "../api";

// ================== Interfaces ==================

export interface AdminStats {
  totalUsers: number;
  activeSessions: number;
  predictionsToday: number;
  averageAiResponseTime: number;
  errorRate: number;
}

export interface User {
  id: number;
  name: string;
  email: string;
  role: string | number;
  isActive: boolean;
  lastLogin: string;
  reportsCount: number;
  phone: string;
  joinDate: string;
  gender: string;
  age: number;
}

export interface AuditLog {
  timestamp: string;
  user: string;
  role: string;
  action: string;
  details: string;
  status: string;
}

// ================== Admin Service ==================

export const adminService = {
  // ================= Dashboard =================

  getStats: async (): Promise<AdminStats> => {
    const response = await api.get("/admin/system-metrics");
    return response.data;
  },

  // ================= Users =================

  getUsers: async (params?: {
    search?: string;
    role?: string;
    status?: string;
    page?: number;
    limit?: number;
  }) => {
    const response = await api.get("/admin/users", {
      params,
    });

    return response.data;
  },

  updateUser: async (
    userId: number,
    data: {
      name: string;
      email: string;
      role: number;
    }
  ) => {
    const response = await api.patch(
      `/admin/users/${userId}`,
      data
    );

    return response.data;
  },

  activateUser: async (userId: number) => {
    const response = await api.patch(
      `/admin/users/${userId}/activate`
    );

    return response.data;
  },

  deactivateUser: async (userId: number) => {
    const response = await api.patch(
      `/admin/users/${userId}/deactivate`
    );

    return response.data;
  },

  // ================= Audit Logs =================

  getAuditLogs: async (params?: {
    page?: number;
    limit?: number;
  }) => {
    const response = await api.get(
      "/admin/audit-logs",
      {
        params,
      }
    );

    return response.data;
  },
};