import axiosInstance from './axiosInstance';
import type {
  BackendApiResponse,
  BackendCompany,
  CompanyRequest,
} from '../types/api';

/**
 * Backend `Company` has a bidirectional `@OneToMany` <-> `@ManyToOne` relation with `Account`
 * without `@JsonIgnore`/`@JsonManagedReference`, so Jackson hits max nesting depth (500)
 * mid-stream once a company has accounts. This helper parses valid JSON normally and,
 * if truncated by Jackson depth error, recovers top-level company objects cleanly.
 */
function parseCompanyPayload<T>(raw: unknown, isList: boolean): T {
  if (typeof raw !== 'string') {
    return raw as T;
  }

  try {
    return JSON.parse(raw) as T;
  } catch (parseErr) {
    if (!raw.includes('Document nesting depth')) {
      throw parseErr;
    }

    // Recover top-level fields up to `"accounts":` before recursion begins
    const recovered: BackendCompany[] = [];
    const pattern =
      /\{\s*"id"\s*:\s*(\d+)\s*,\s*"companyName"\s*:\s*("(?:\\.|[^"\\])*")\s*,\s*"accountType"\s*:\s*("(?:\\.|[^"\\])*")\s*,\s*"contactPerson"\s*:\s*(null|"(?:\\.|[^"\\])*")\s*,\s*"email"\s*:\s*(null|"(?:\\.|[^"\\])*")\s*,\s*"status"\s*:\s*(true|false)\s*,\s*"createdAt"\s*:\s*(null|"(?:\\.|[^"\\])*")\s*,\s*"updatedAt"\s*:\s*(null|"(?:\\.|[^"\\])*")/g;

    const seenIds = new Set<number>();
    let match: RegExpExecArray | null;
    while ((match = pattern.exec(raw)) !== null) {
      const id = Number(match[1]);
      if (seenIds.has(id)) continue;
      seenIds.add(id);

      recovered.push({
        id,
        companyName: JSON.parse(match[2]) as string,
        accountType: JSON.parse(match[3]) as BackendCompany['accountType'],
        contactPerson: JSON.parse(match[4]) as string | null,
        email: JSON.parse(match[5]) as string | null,
        status: match[6] === 'true',
        createdAt: (JSON.parse(match[7]) as string | null) || '',
        updatedAt: (JSON.parse(match[8]) as string | null) || '',
      });
    }

    if (recovered.length > 0) {
      console.warn(
        '[FinTrack API] Backend returned truncated JSON due to Company<->Account circular serialization; recovered top-level company metadata.'
      );
      return (isList ? recovered : recovered[0]) as T;
    }

    throw parseErr;
  }
}

export const companyApi = {
  getAll: async (): Promise<BackendCompany[]> => {
    const { data } = await axiosInstance.get<BackendCompany[]>('/api/companies', {
      transformResponse: [(res) => parseCompanyPayload<BackendCompany[]>(res, true)],
    });
    return data;
  },

  getById: async (id: number | string): Promise<BackendCompany> => {
    const { data } = await axiosInstance.get<BackendCompany>(`/api/companies/${id}`, {
      transformResponse: [(res) => parseCompanyPayload<BackendCompany>(res, false)],
    });
    return data;
  },

  create: async (
    payload: CompanyRequest
  ): Promise<BackendApiResponse<BackendCompany>> => {
    const { data } = await axiosInstance.post<BackendApiResponse<BackendCompany>>(
      '/api/companies/create',
      payload
    );
    return data;
  },

  update: async (
    id: number | string,
    payload: CompanyRequest
  ): Promise<BackendApiResponse<null>> => {
    const { data } = await axiosInstance.put<BackendApiResponse<null>>(
      `/api/companies/update/${id}`,
      payload
    );
    return data;
  },

  deactivate: async (id: number | string): Promise<BackendApiResponse<null>> => {
    const { data } = await axiosInstance.delete<BackendApiResponse<null>>(
      `/api/companies/deactivate/${id}`
    );
    return data;
  },
};
