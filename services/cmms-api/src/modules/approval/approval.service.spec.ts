import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { ApprovalService } from './approval.service';
import {
  ApprovalRule, ApprovalDocumentType, ApprovalLevelName,
} from '../../database/entities/approval-rule.entity';
import {
  ApprovalRecord, ApprovalRecordStatus,
} from '../../database/entities/approval-record.entity';
import { User, UserRole } from '../../database/entities/user.entity';
import { WorkRequest } from '../../database/entities/work-request.entity';
import { TimelineService } from '../timeline/timeline.service';

const mockRuleQueryBuilder = {
  where: jest.fn().mockReturnThis(),
  andWhere: jest.fn().mockReturnThis(),
  orderBy: jest.fn().mockReturnThis(),
  addOrderBy: jest.fn().mockReturnThis(),
  getMany: jest.fn().mockResolvedValue([]),
};

const mockRecordQueryBuilder = {
  where: jest.fn().mockReturnThis(),
  andWhere: jest.fn().mockReturnThis(),
  orderBy: jest.fn().mockReturnThis(),
  getMany: jest.fn().mockResolvedValue([]),
};

const mockRuleRepo = {
  create: jest.fn(),
  save: jest.fn(),
  findOne: jest.fn(),
  createQueryBuilder: jest.fn(() => mockRuleQueryBuilder),
};

const mockRecordRepo = {
  create: jest.fn(),
  save: jest.fn(),
  findOne: jest.fn(),
  find: jest.fn().mockResolvedValue([]),
  createQueryBuilder: jest.fn(() => mockRecordQueryBuilder),
};

const mockUserRepo = {
  find: jest.fn().mockResolvedValue([]),
};

const mockWrRepo = {
  findOne: jest.fn(),
  save: jest.fn(),
};

const mockTimelineService = {
  add: jest.fn().mockResolvedValue({}),
};

describe('ApprovalService', () => {
  let service: ApprovalService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ApprovalService,
        { provide: getRepositoryToken(ApprovalRule), useValue: mockRuleRepo },
        { provide: getRepositoryToken(ApprovalRecord), useValue: mockRecordRepo },
        { provide: getRepositoryToken(User), useValue: mockUserRepo },
        { provide: getRepositoryToken(WorkRequest), useValue: mockWrRepo },
        { provide: TimelineService, useValue: mockTimelineService },
      ],
    }).compile();

    service = module.get<ApprovalService>(ApprovalService);
    jest.clearAllMocks();
  });

  const buildRule = (overrides: Partial<ApprovalRule> = {}): ApprovalRule => ({
    id: 'rule-1',
    tenantId: 't1',
    name: 'Test rule',
    description: '' as any,
    documentType: ApprovalDocumentType.WORK_REQUEST,
    levelCount: 1,
    levelName1: ApprovalLevelName.HEAD_OF_DEPARTMENT,
    levelName2: '' as any,
    amountMin: 0,
    amountMax: 500000,
    priority: 100,
    isActive: true,
    createdBy: 'admin',
    createdAt: new Date(),
    updatedAt: new Date(),
    ...overrides,
  });

  const buildRecord = (overrides: Partial<ApprovalRecord> = {}): ApprovalRecord => ({
    id: 'rec-1',
    tenantId: 't1',
    documentType: ApprovalDocumentType.WORK_REQUEST,
    documentId: 'wr-1',
    level: 1,
    levelName: ApprovalLevelName.HEAD_OF_DEPARTMENT,
    requiredRole: UserRole.HOD,
    assignedApproverId: '' as any,
    assignedApproverName: '' as any,
    amountThreshold: 0,
    status: ApprovalRecordStatus.PENDING,
    decidedById: '' as any,
    decidedByName: '' as any,
    decidedAt: '' as any,
    comment: '' as any,
    createdAt: new Date(),
    updatedAt: new Date(),
    ...overrides,
  } as any);

  describe('findApplicableRule', () => {
    it('returns the first matching rule', async () => {
      const rule = buildRule();
      mockRuleQueryBuilder.getMany.mockResolvedValue([rule]);
      const result = await service.findApplicableRule('t1', ApprovalDocumentType.WORK_REQUEST, 50000);
      expect(result).toEqual(rule);
    });

    it('returns null when no rule matches', async () => {
      mockRuleQueryBuilder.getMany.mockResolvedValue([]);
      const result = await service.findApplicableRule('t1', ApprovalDocumentType.WORK_REQUEST, 9999999);
      expect(result).toBeNull();
    });
  });

  describe('createChain', () => {
    it('returns empty array when no rule applies', async () => {
      mockRuleQueryBuilder.getMany.mockResolvedValue([]);
      const records = await service.createChain({
        tenantId: 't1', documentType: ApprovalDocumentType.WORK_REQUEST,
        documentId: 'wr-1', amount: 5000, createdBy: 'u1',
      });
      expect(records).toEqual([]);
    });

    it('creates a 1-level chain', async () => {
      const rule = buildRule({ levelCount: 1 });
      mockRuleQueryBuilder.getMany.mockResolvedValue([rule]);
      mockRecordRepo.create.mockImplementation((data) => ({ ...data, id: 'rec-1' }));
      mockRecordRepo.save.mockImplementation((entity) => Promise.resolve(entity));

      const records = await service.createChain({
        tenantId: 't1', documentType: ApprovalDocumentType.WORK_REQUEST,
        documentId: 'wr-1', amount: 50000, createdBy: 'u1',
      });

      expect(records).toHaveLength(1);
      expect(records[0].level).toBe(1);
      expect(records[0].requiredRole).toBe(UserRole.HOD);
      expect(mockTimelineService.add).toHaveBeenCalledWith(
        expect.objectContaining({ action: 'approval_requested' }),
      );
    });

    it('creates a 2-level chain when rule requires', async () => {
      const rule = buildRule({
        levelCount: 2,
        levelName2: ApprovalLevelName.MANAGING_DIRECTOR,
        amountMin: 500001,
        amountMax: 5000000,
      });
      mockRuleQueryBuilder.getMany.mockResolvedValue([rule]);
      mockRecordRepo.create.mockImplementation((data) => ({ ...data, id: `rec-${data.level}` }));
      mockRecordRepo.save.mockImplementation((entity) => Promise.resolve(entity));

      const records = await service.createChain({
        tenantId: 't1', documentType: ApprovalDocumentType.WORK_REQUEST,
        documentId: 'wr-1', amount: 1000000, createdBy: 'u1',
      });

      expect(records).toHaveLength(2);
      expect(records[0].requiredRole).toBe(UserRole.HOD);
      expect(records[1].requiredRole).toBe(UserRole.MD);
    });
  });

  describe('listEligibleApprovers', () => {
    it('returns active users with the given role', async () => {
      const users = [{ id: 'u1', role: UserRole.HOD }];
      mockUserRepo.find.mockResolvedValue(users);
      const result = await service.listEligibleApprovers('t1', UserRole.HOD);
      expect(result).toEqual(users);
      expect(mockUserRepo.find).toHaveBeenCalledWith(
        expect.objectContaining({ where: { tenantId: 't1', role: UserRole.HOD, isActive: true } }),
      );
    });
  });

  describe('assignApprover', () => {
    it('assigns an approver to a pending record', async () => {
      const record = buildRecord();
      mockRecordRepo.findOne.mockResolvedValue(record);
      mockRecordRepo.save.mockImplementation((entity) => Promise.resolve(entity));

      const result = await service.assignApprover('rec-1', 'u2', 'HOD Person');

      expect(result.assignedApproverId).toBe('u2');
      expect(result.assignedApproverName).toBe('HOD Person');
    });

    it('rejects when record is not pending', async () => {
      mockRecordRepo.findOne.mockResolvedValue(buildRecord({ status: ApprovalRecordStatus.APPROVED }));
      await expect(service.assignApprover('rec-1', 'u2', 'HOD Person')).rejects.toThrow(/Cannot assign/);
    });

    it('throws NotFoundException when record missing', async () => {
      mockRecordRepo.findOne.mockResolvedValue(null);
      await expect(service.assignApprover('rec-missing', 'u2', 'HOD')).rejects.toThrow(/not found/);
    });
  });

  describe('approve', () => {
    it('approves the record and marks chainComplete=false when more levels pending', async () => {
      const rec1 = buildRecord({ id: 'rec-1', level: 1 });
      const rec2 = buildRecord({ id: 'rec-2', level: 2 });
      mockRecordRepo.findOne.mockResolvedValue(rec1);
      mockRecordRepo.save.mockImplementation((entity) => Promise.resolve(entity));
      mockRecordRepo.find.mockResolvedValue([rec1, rec2]);

      const { record, chainComplete } = await service.approve('rec-1', 'u2', 'HOD Person', 'ok');

      expect(record.status).toBe(ApprovalRecordStatus.APPROVED);
      expect(chainComplete).toBe(false);
      expect(mockTimelineService.add).toHaveBeenCalledWith(
        expect.objectContaining({ action: 'approved' }),
      );
    });

    it('marks chainComplete=true and updates WR status to approved when all approved', async () => {
      const rec1 = buildRecord({ id: 'rec-1', level: 1, status: ApprovalRecordStatus.APPROVED });
      const rec2 = buildRecord({ id: 'rec-2', level: 2 });
      mockRecordRepo.findOne.mockResolvedValue(rec2);
      mockRecordRepo.save.mockImplementation((entity) => Promise.resolve(entity));
      mockRecordRepo.find.mockResolvedValue([rec1, rec2]);
      mockWrRepo.findOne.mockResolvedValue({ id: 'wr-1', tenantId: 't1' });
      mockWrRepo.save.mockImplementation((entity) => Promise.resolve(entity));

      const { record, chainComplete } = await service.approve('rec-2', 'u3', 'MD Person', 'ok');

      expect(record.status).toBe(ApprovalRecordStatus.APPROVED);
      expect(chainComplete).toBe(true);
      expect(mockWrRepo.save).toHaveBeenCalled();
    });

    it('rejects approval by non-assigned approver', async () => {
      mockRecordRepo.findOne.mockResolvedValue(buildRecord({ assignedApproverId: 'u-other' }));
      await expect(service.approve('rec-1', 'u2', 'HOD Person')).rejects.toThrow(/Only the assigned approver/);
    });

    it('rejects approval of already-approved record', async () => {
      mockRecordRepo.findOne.mockResolvedValue(buildRecord({ status: ApprovalRecordStatus.APPROVED }));
      await expect(service.approve('rec-1', 'u2', 'HOD')).rejects.toThrow(/Cannot approve/);
    });
  });

  describe('reject', () => {
    it('rejects the record and skips remaining pending records', async () => {
      const rec1 = buildRecord({ id: 'rec-1', level: 1 });
      const rec2 = buildRecord({ id: 'rec-2', level: 2 });
      mockRecordRepo.findOne.mockResolvedValue(rec1);
      mockRecordRepo.save.mockImplementation((entity) => Promise.resolve(entity));
      mockRecordRepo.find.mockResolvedValue([rec1, rec2]);

      const { record, chainRejected } = await service.reject('rec-1', 'u2', 'HOD', 'not justified');

      expect(record.status).toBe(ApprovalRecordStatus.REJECTED);
      expect(chainRejected).toBe(true);
      expect(mockTimelineService.add).toHaveBeenCalledWith(
        expect.objectContaining({ action: 'rejected' }),
      );
    });
  });

  describe('getChain / getPendingForApprover / getPendingForRole', () => {
    it('getChain returns records ordered by level', async () => {
      mockRecordRepo.find.mockResolvedValue([buildRecord({ level: 1 }), buildRecord({ level: 2 })]);
      const chain = await service.getChain('t1', ApprovalDocumentType.WORK_REQUEST, 'wr-1');
      expect(chain).toHaveLength(2);
    });

    it('getPendingForApprover returns assigned pending records', async () => {
      mockRecordRepo.find.mockResolvedValue([buildRecord()]);
      const records = await service.getPendingForApprover('t1', 'u2');
      expect(records).toHaveLength(1);
    });

    it('getPendingForRole returns unassigned pending records for the role', async () => {
      mockRecordQueryBuilder.getMany.mockResolvedValue([buildRecord()]);
      const records = await service.getPendingForRole('t1', UserRole.HOD);
      expect(records).toHaveLength(1);
    });

    it('getAllPending returns all pending for tenant', async () => {
      mockRecordRepo.find.mockResolvedValue([buildRecord(), buildRecord({ id: 'rec-2' })]);
      const records = await service.getAllPending('t1');
      expect(records).toHaveLength(2);
    });
  });
});
