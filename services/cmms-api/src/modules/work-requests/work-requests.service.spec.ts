import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { WorkRequestsService } from './work-requests.service';
import { WorkRequest, WorkRequestStatus, WorkRequestType, WorkRequestPriority } from '../../database/entities/work-request.entity';
import { WorkOrder, WorkOrderStatus, WorkOrderType, WorkOrderPriority } from '../../database/entities/work-order.entity';
import { ApprovalService } from '../approval/approval.service';
import { TimelineService } from '../timeline/timeline.service';
import { NotificationsService } from '../notifications/notifications.service';

const mockQueryBuilder = {
  where: jest.fn().mockReturnThis(),
  andWhere: jest.fn().mockReturnThis(),
  orderBy: jest.fn().mockReturnThis(),
  skip: jest.fn().mockReturnThis(),
  take: jest.fn().mockReturnThis(),
  getManyAndCount: jest.fn().mockResolvedValue([[], 0]),
};

const mockWrRepo = {
  create: jest.fn(),
  save: jest.fn(),
  findOne: jest.fn(),
  find: jest.fn(),
  count: jest.fn().mockResolvedValue(0),
  createQueryBuilder: jest.fn(() => mockQueryBuilder),
};

const mockWoRepo = {
  create: jest.fn(),
  save: jest.fn(),
  count: jest.fn().mockResolvedValue(0),
};

const mockApprovalService = {
  createChain: jest.fn(),
  getChain: jest.fn(),
};

const mockTimelineService = {
  add: jest.fn().mockResolvedValue({}),
  getForEntity: jest.fn().mockResolvedValue([]),
};

const mockNotificationsService = {
  send: jest.fn().mockResolvedValue({}),
};

describe('WorkRequestsService', () => {
  let service: WorkRequestsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        WorkRequestsService,
        { provide: getRepositoryToken(WorkRequest), useValue: mockWrRepo },
        { provide: getRepositoryToken(WorkOrder), useValue: mockWoRepo },
        { provide: ApprovalService, useValue: mockApprovalService },
        { provide: TimelineService, useValue: mockTimelineService },
        { provide: NotificationsService, useValue: mockNotificationsService },
      ],
    }).compile();

    service = module.get<WorkRequestsService>(WorkRequestsService);
    jest.clearAllMocks();
  });

  const buildWr = (overrides: Partial<WorkRequest> = {}): WorkRequest => ({
    id: 'wr-1',
    tenantId: 't1',
    wrNumber: 'WR-2026-00001',
    title: 'Fix AC',
    description: 'Not cooling',
    type: WorkRequestType.CORRECTIVE,
    priority: WorkRequestPriority.MEDIUM,
    status: WorkRequestStatus.DRAFT,
    requesterId: 'u1',
    requesterName: 'Chidi',
    siteId: 's1',
    clientId: 'c1',
    assetId: '' as any,
    contractId: '' as any,
    cpReviewerId: 'cp1',
    auditorId: 'a1',
    estimatedAmount: 50000,
    approvedAmount: 0,
    currency: 'NGN',
    submittedAt: '' as any,
    cpReviewedAt: '' as any,
    auditedAt: '' as any,
    approvedAt: '' as any,
    rejectedAt: '' as any,
    rejectedById: '' as any,
    rejectionReason: '' as any,
    cpComment: '' as any,
    auditComment: '' as any,
    convertedToId: '' as any,
    convertedToType: '' as any,
    convertedAt: '' as any,
    attachments: [] as any,
    metadata: {} as any,
    totalApprovalLevels: 0,
    currentApprovalLevel: 0,
    createdBy: 'u1',
    updatedBy: '' as any,
    createdAt: new Date(),
    updatedAt: new Date(),
    ...overrides,
  } as any);

  describe('create', () => {
    it('creates a WR with draft status, generates wrNumber, and adds timeline entry', async () => {
      const dto = {
        tenantId: 't1', title: 'Test', createdBy: 'u1', requesterName: 'Chidi',
        type: WorkRequestType.CORRECTIVE, priority: WorkRequestPriority.MEDIUM,
        siteId: 's1', clientId: 'c1', estimatedAmount: 100000,
      } as any;
      mockWrRepo.create.mockReturnValue(buildWr({ wrNumber: 'WR-2026-00001' }));
      mockWrRepo.save.mockResolvedValue(buildWr());

      const result = await service.create(dto);

      expect(result.status).toBe(WorkRequestStatus.DRAFT);
      expect(mockWrRepo.create).toHaveBeenCalled();
      expect(mockWrRepo.save).toHaveBeenCalled();
      expect(mockTimelineService.add).toHaveBeenCalledWith(
        expect.objectContaining({ action: 'created', entityType: 'work_request' }),
      );
    });
  });

  describe('findOne', () => {
    it('returns the WR if found', async () => {
      mockWrRepo.findOne.mockResolvedValue(buildWr());
      const wr = await service.findOne('t1', 'wr-1');
      expect(wr.id).toBe('wr-1');
    });

    it('throws NotFoundException if not found', async () => {
      mockWrRepo.findOne.mockResolvedValue(null);
      await expect(service.findOne('t1', 'missing')).rejects.toThrow('Work request not found');
    });
  });

  describe('submit', () => {
    it('transitions draft -> under_cp_review when CP reviewer is set', async () => {
      const wr = buildWr({ status: WorkRequestStatus.DRAFT });
      mockWrRepo.findOne.mockResolvedValue(wr);
      mockWrRepo.save.mockImplementation((entity) => Promise.resolve(entity));

      const saved = await service.submit('t1', 'wr-1', 'u1', 'Chidi');

      expect(saved.status).toBe(WorkRequestStatus.UNDER_CP_REVIEW);
      expect(mockTimelineService.add).toHaveBeenCalledWith(
        expect.objectContaining({ action: 'submitted' }),
      );
      expect(mockNotificationsService.send).toHaveBeenCalledWith(
        expect.objectContaining({ event: 'cp_review_needed', userId: 'cp1' }),
      );
    });

    it('rejects if CP reviewer is missing', async () => {
      mockWrRepo.findOne.mockResolvedValue(buildWr({ cpReviewerId: '' as any }));
      await expect(service.submit('t1', 'wr-1', 'u1', 'Chidi')).rejects.toThrow(/CP reviewer/);
    });

    it('rejects if auditor is missing', async () => {
      mockWrRepo.findOne.mockResolvedValue(buildWr({ auditorId: '' as any }));
      await expect(service.submit('t1', 'wr-1', 'u1', 'Chidi')).rejects.toThrow(/Auditor/);
    });

    it('rejects if status is not draft or submitted', async () => {
      mockWrRepo.findOne.mockResolvedValue(buildWr({ status: WorkRequestStatus.APPROVED }));
      await expect(service.submit('t1', 'wr-1', 'u1', 'Chidi')).rejects.toThrow(/Cannot submit/);
    });
  });

  describe('cpReview (accept)', () => {
    it('transitions under_cp_review -> under_audit_review and notifies auditor', async () => {
      const wr = buildWr({ status: WorkRequestStatus.UNDER_CP_REVIEW });
      mockWrRepo.findOne.mockResolvedValue(wr);
      mockWrRepo.save.mockImplementation((entity) => Promise.resolve(entity));

      const saved = await service.cpReview('t1', 'wr-1', 'cp1', 'Funmi', true, 'looks good');

      expect(saved.status).toBe(WorkRequestStatus.UNDER_AUDIT_REVIEW);
      expect(mockNotificationsService.send).toHaveBeenCalledWith(
        expect.objectContaining({ event: 'audit_review_needed', userId: 'a1' }),
      );
    });
  });

  describe('cpReview (reject)', () => {
    it('transitions to REJECTED and notifies requester', async () => {
      const wr = buildWr({ status: WorkRequestStatus.UNDER_CP_REVIEW });
      mockWrRepo.findOne.mockResolvedValue(wr);
      mockWrRepo.save.mockImplementation((entity) => Promise.resolve(entity));

      const saved = await service.cpReview('t1', 'wr-1', 'cp1', 'Funmi', false, 'insufficient detail');

      expect(saved.status).toBe(WorkRequestStatus.REJECTED);
      expect(mockNotificationsService.send).toHaveBeenCalledWith(
        expect.objectContaining({ event: 'request_rejected', userId: 'u1' }),
      );
    });
  });

  describe('auditReview (accept)', () => {
    it('transitions to PENDING_APPROVAL and creates approval chain', async () => {
      const wr = buildWr({ status: WorkRequestStatus.UNDER_AUDIT_REVIEW });
      mockWrRepo.findOne.mockResolvedValue(wr);
      mockWrRepo.save.mockImplementation((entity) => Promise.resolve(entity));
      mockApprovalService.createChain.mockResolvedValue([
        { id: 'rec1', levelName: 'head_of_department', requiredRole: 'hod', status: 'pending' },
      ]);

      const saved = await service.auditReview('t1', 'wr-1', 'a1', 'Auditor', true, 'ok');

      expect(saved.status).toBe(WorkRequestStatus.PENDING_APPROVAL);
      expect(saved.totalApprovalLevels).toBe(1);
      expect(mockApprovalService.createChain).toHaveBeenCalledWith(
        expect.objectContaining({ documentType: 'work_request', amount: 50000 }),
      );
      expect(mockNotificationsService.send).toHaveBeenCalledWith(
        expect.objectContaining({ event: 'approval_requested' }),
      );
    });

    it('auto-approves when no approval rule matches', async () => {
      const wr = buildWr({ status: WorkRequestStatus.UNDER_AUDIT_REVIEW });
      mockWrRepo.findOne.mockResolvedValue(wr);
      mockWrRepo.save.mockImplementation((entity) => Promise.resolve(entity));
      mockApprovalService.createChain.mockResolvedValue([]);

      const saved = await service.auditReview('t1', 'wr-1', 'a1', 'Auditor', true, 'ok');

      expect(saved.status).toBe(WorkRequestStatus.APPROVED);
    });
  });

  describe('convertToWorkOrder', () => {
    it('creates a work order from an approved WR and marks WR converted', async () => {
      const wr = buildWr({ status: WorkRequestStatus.APPROVED });
      mockWrRepo.findOne.mockResolvedValue(wr);
      mockWoRepo.create.mockReturnValue({ id: 'wo-1' });
      mockWoRepo.save.mockResolvedValue({ id: 'wo-1', woNumber: 'WO-2026-00001' });
      mockWrRepo.save.mockImplementation((entity) => Promise.resolve(entity));

      const result = await service.convertToWorkOrder('t1', 'wr-1', 'u1');

      expect(result.workOrder.id).toBe('wo-1');
      expect(result.workRequest.status).toBe(WorkRequestStatus.CONVERTED);
      expect(result.workRequest.convertedToId).toBe('wo-1');
      expect(result.workRequest.convertedToType).toBe('work_order');
      expect(mockTimelineService.add).toHaveBeenCalledWith(
        expect.objectContaining({ action: 'converted' }),
      );
    });

    it('rejects when WR is not approved', async () => {
      mockWrRepo.findOne.mockResolvedValue(buildWr({ status: WorkRequestStatus.DRAFT }));
      await expect(service.convertToWorkOrder('t1', 'wr-1', 'u1')).rejects.toThrow(/Must be approved/);
    });

    it('rejects when already converted', async () => {
      mockWrRepo.findOne.mockResolvedValue(buildWr({
        status: WorkRequestStatus.APPROVED,
        convertedToId: 'wo-prev',
      }));
      await expect(service.convertToWorkOrder('t1', 'wr-1', 'u1')).rejects.toThrow(/Already converted/);
    });
  });

  describe('listForReviewer / listForApprover', () => {
    it('returns submitted + under_cp_review for procurement role', async () => {
      mockWrRepo.find.mockResolvedValue([buildWr(), buildWr()]);
      const result = await service.listForReviewer('t1', 'procurement');
      expect(result).toHaveLength(2);
      expect(mockWrRepo.find).toHaveBeenCalled();
    });

    it('returns under_audit_review for auditor role', async () => {
      mockWrRepo.find.mockResolvedValue([buildWr()]);
      const result = await service.listForReviewer('t1', 'auditor');
      expect(result).toHaveLength(1);
    });

    it('returns empty for unknown role', async () => {
      const result = await service.listForReviewer('t1', 'unknown');
      expect(result).toEqual([]);
    });

    it('returns pending_approval for HOD', async () => {
      mockWrRepo.find.mockResolvedValue([buildWr({ status: WorkRequestStatus.PENDING_APPROVAL })]);
      const result = await service.listForApprover('t1', 'hod');
      expect(result).toHaveLength(1);
    });

    it('returns pending_approval for MD', async () => {
      mockWrRepo.find.mockResolvedValue([buildWr({ status: WorkRequestStatus.PENDING_APPROVAL })]);
      const result = await service.listForApprover('t1', 'md');
      expect(result).toHaveLength(1);
    });

    it('returns empty for technician', async () => {
      const result = await service.listForApprover('t1', 'technician');
      expect(result).toEqual([]);
    });
  });

  describe('handleApprovalChainComplete', () => {
    it('transitions to APPROVED and notifies requester', async () => {
      const wr = buildWr({ status: WorkRequestStatus.PENDING_APPROVAL, totalApprovalLevels: 2 });
      mockWrRepo.findOne.mockResolvedValue(wr);
      mockWrRepo.save.mockImplementation((entity) => Promise.resolve(entity));

      const saved = await service.handleApprovalChainComplete('t1', 'wr-1');

      expect(saved.status).toBe(WorkRequestStatus.APPROVED);
      expect(saved.currentApprovalLevel).toBe(2);
      expect(mockNotificationsService.send).toHaveBeenCalledWith(
        expect.objectContaining({ event: 'request_approved' }),
      );
    });
  });
});
