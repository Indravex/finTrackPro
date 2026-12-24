import { companyApi } from '../api/companyApi';
import type { Company } from '../types';
import type { BackendCompany, CompanyRequest } from '../types/api';

export function mapBackendCompany(c: BackendCompany): Company {
  return {
    id: String(c.id),
    name: c.companyName,
    accountType: c.accountType || 'CURRENT',
    contactPerson: c.contactPerson || '',
    email: c.email || '',
    status: c.status,
    createdAt: c.createdAt || '',
    updatedAt: c.updatedAt,
    code: c.accountType || 'CORP',
    taxId: `ID-${c.id}`,
    currency: 'INR',
    address: '',
    phone: '',
    accountCount: Array.isArray(c.accounts) ? c.accounts.length : undefined,
  };
}

export const companyService = {
  getAll: async (): Promise<Company[]> => {
    const companies = await companyApi.getAll();
    return Array.isArray(companies) ? companies.map(mapBackendCompany) : [];
  },

  getById: async (id: number | string): Promise<Company> => {
    const company = await companyApi.getById(id);
    return mapBackendCompany(company);
  },

  create: async (payload: CompanyRequest): Promise<{ company: Company; message: string }> => {
    const response = await companyApi.create(payload);
    if (!response.success || !response.data) {
      throw new Error(response.message || 'Failed to create company');
    }
    return {
      company: mapBackendCompany(response.data),
      message: response.message || 'Company added successfully',
    };
  },

  update: async (id: number | string, payload: CompanyRequest): Promise<{ message: string }> => {
    const response = await companyApi.update(id, payload);
    if (!response.success) {
      throw new Error(response.message || 'Failed to update company');
    }
    return {
      message: response.message || 'Company updated successfully',
    };
  },

  deactivate: async (id: number | string): Promise<{ message: string }> => {
    const response = await companyApi.deactivate(id);
    if (!response.success) {
      throw new Error(response.message || 'Failed to deactivate company');
    }
    return {
      message: response.message || 'Company deactivated successfully',
    };
  },
};
