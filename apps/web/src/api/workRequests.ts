import api from './client';
import type {
  WorkRequest, PaginatedResponse, WorkRequestStatus, WorkRequestType,
} from '../types';

export interface CreateWorkRequestInput {
  title: string;
  description: string;
  type?: WorkRequestType;
  priority?: string;
  siteId: string;
  clientId: string;
  contractId?: string;
  assetId?: string;
  cpReviewerId?: string;
  auditorId?: string;
  estimatedAmount: number;
  currency?: string;
  attachments?: string[];
  requesterName: string;
  requesterEmail?: string;
  requesterPhone?: string;
}

export const listWorkRequests = async (params?: {
  page?: number; limit?: number; status?: WorkRequestStatus; type?: WorkRequestType;
  requesterId?: string; siteId?: string; clientId?: string; search?: string;
}): Promise<PaginatedResponse<WorkRequest>> => {
  const { data } = await api.get('/work-requests', { params });
  return data;
};

export const getWorkRequest = async (id: string): Promise<WorkRequest> => {
  const { data } = await api.get(`/work-requests/${id}`);
  return data;
};

export const createWorkRequest = async (input: CreateWorkRequestInput): Promise<WorkRequest> => {
  const { data } = await api.post('/work-requests', input);
  return data;
};

export const updateWorkRequest = async (
  id: string, dto: Partial<CreateWorkRequestInput>,
): Promise<WorkRequest> => {
  const { data } = await api.put(`/work-requests/${id}`, dto);
  return data;
};

export const submitWorkRequest = async (id: string, actor: { actorId: string; actorName: string }): Promise<WorkRequest> => {
  const { data } = await api.post(`/work-requests/${id}/submit`, actor);
  return data;
};

export const cpReviewWorkRequest = async (
  id: string, dto: { actorId: string; actorName: string; accept: boolean; comment?: string },
): Promise<WorkRequest> => {
  const { data } = await api.post(`/work-requests/${id}/cp-review`, dto);
  return data;
};

export const auditReviewWorkRequest = async (
  id: string, dto: { actorId: string; actorName: string; accept: boolean; comment?: string },
): Promise<WorkRequest> => {
  const { data } = await api.post(`/work-requests/${id}/audit-review`, dto);
  return data;
};

export const convertWorkRequest = async (
  id: string, actorId: string,
): Promise<{ workRequest: WorkRequest; workOrder: any }> => {
  const { data } = await api.post(`/work-requests/${id}/convert`, { actorId });
  return data;
};

export const getWorkRequestTimeline = async (id: string): Promise<any[]> => {
  const { data } = await api.get(`/work-requests/${id}/timeline`);
  return data;
};

export const getWorkRequestApprovalChain = async (id: string): Promise<any[]> => {
  const { data } = await api.get(`/work-requests/${id}/approval-chain`);
  return data;
};

export const getReviewerQueue = async (role: 'procurement' | 'auditor'): Promise<WorkRequest[]> => {
  const { data } = await api.get('/work-requests/reviewer-queue', { params: { role } });
  return data;
};

export const getApproverQueue = async (role: 'hod' | 'md'): Promise<WorkRequest[]> => {
  const { data } = await api.get('/work-requests/approver-queue', { params: { role } });
  return data;
};
