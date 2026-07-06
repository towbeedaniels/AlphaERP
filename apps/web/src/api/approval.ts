import api from './client';
import type {
  ApprovalRule, ApprovalDocumentType, ApprovalRecord, EligibleApprover,
} from '../types';

export const listApprovalRules = async (documentType?: ApprovalDocumentType): Promise<ApprovalRule[]> => {
  const { data } = await api.get('/approval/rules', { params: { documentType } });
  return data;
};

export const createApprovalRule = async (rule: {
  name: string; description?: string;
  documentType: ApprovalDocumentType;
  amountMin?: number; amountMax?: number;
  levelCount: number; levelName1: string; levelName2?: string;
  priority?: number; isActive?: boolean;
}): Promise<ApprovalRule> => {
  const { data } = await api.post('/approval/rules', rule);
  return data;
};

export const updateApprovalRule = async (id: string, rule: Partial<ApprovalRule>): Promise<ApprovalRule> => {
  const { data } = await api.put(`/approval/rules/${id}`, rule);
  return data;
};

export const listEligibleApprovers = async (role: string): Promise<EligibleApprover[]> => {
  const { data } = await api.get('/approval/eligible-approvers', { params: { role } });
  return data;
};

export const getApprovalChain = async (
  documentType: ApprovalDocumentType, documentId: string,
): Promise<ApprovalRecord[]> => {
  const { data } = await api.get(`/approval/chain/${documentType}/${documentId}`);
  return data;
};

export const listAllPending = async (): Promise<ApprovalRecord[]> => {
  const { data } = await api.get('/approval/pending');
  return data;
};

export const assignApprover = async (
  recordId: string, approver: { approverId: string; approverName: string },
): Promise<ApprovalRecord> => {
  const { data } = await api.post(`/approval/records/${recordId}/assign`, approver);
  return data;
};

export const approveRecord = async (
  recordId: string, decider: { deciderId: string; deciderName: string; comment?: string },
): Promise<{ record: ApprovalRecord; chainComplete: boolean }> => {
  const { data } = await api.post(`/approval/records/${recordId}/approve`, decider);
  return data;
};

export const rejectRecord = async (
  recordId: string, decider: { deciderId: string; deciderName: string; reason: string },
): Promise<{ record: ApprovalRecord; chainRejected: boolean }> => {
  const { data } = await api.post(`/approval/records/${recordId}/reject`, decider);
  return data;
};
