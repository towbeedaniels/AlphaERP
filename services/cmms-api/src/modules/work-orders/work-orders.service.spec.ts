import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { getQueueToken } from '@nestjs/bull';
import { WorkOrdersService } from './work-orders.service';
import { WorkOrder, WorkOrderStatus } from '../../database/entities/work-order.entity';
import { NotificationsService } from '../notifications/notifications.service';
import { TimelineService } from '../timeline/timeline.service';

describe('WorkOrdersService', () => {
  let service: WorkOrdersService;
  const mockQueryBuilder = {
    where: jest.fn().mockReturnThis(),
    andWhere: jest.fn().mockReturnThis(),
    leftJoinAndSelect: jest.fn().mockReturnThis(),
    orderBy: jest.fn().mockReturnThis(),
    skip: jest.fn().mockReturnThis(),
    take: jest.fn().mockReturnThis(),
    getManyAndCount: jest.fn().mockResolvedValue([[], 0]),
  };

  const mockRepo = {
    create: jest.fn(),
    save: jest.fn(),
    findOne: jest.fn(),
    count: jest.fn().mockResolvedValue(0),
    createQueryBuilder: jest.fn(() => mockQueryBuilder),
  };

  const mockQueue = { add: jest.fn().mockResolvedValue({ id: 'job-1' }) };
  const mockNotificationsService = {
    notifyWOReadyForValidation: jest.fn().mockResolvedValue({}),
    notifyWOReadyForInvoice: jest.fn().mockResolvedValue({}),
  };
  const mockTimelineService = {
    add: jest.fn().mockResolvedValue({}),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        WorkOrdersService,
        { provide: getRepositoryToken(WorkOrder), useValue: mockRepo },
        { provide: getQueueToken('work-orders'), useValue: mockQueue },
        { provide: NotificationsService, useValue: mockNotificationsService },
        { provide: TimelineService, useValue: mockTimelineService },
      ],
    }).compile();

    service = module.get<WorkOrdersService>(WorkOrdersService);
    jest.clearAllMocks();
  });

  it('should create work order', async () => {
    const dto = { tenantId: 't1', title: 'Fix AC', description: 'Not cooling', priority: 'high', siteId: 's1', clientId: 'c1', createdBy: 'u1' };
    const saved = { id: 'wo-1', woNumber: 'WO-2026-001', status: WorkOrderStatus.DRAFT, ...dto };
    mockRepo.create.mockReturnValue(saved);
    mockRepo.save.mockResolvedValue(saved);

    const result = await service.create(dto as any);
    expect(result.woNumber).toMatch(/^WO-/);
    expect(mockRepo.create).toHaveBeenCalled();
  });

  it('should assign work order', async () => {
    mockRepo.findOne.mockResolvedValue({ id: 'wo-1', tenantId: 't1', status: WorkOrderStatus.DRAFT });
    mockRepo.save.mockImplementation(wo => Promise.resolve(wo));

    const result = await service.assign('t1', 'wo-1', 'tech-2');
    expect(result.status).toBe(WorkOrderStatus.ASSIGNED);
    expect(result.assignedTo).toBe('tech-2');
  });

  it('should start work', async () => {
    mockRepo.findOne.mockResolvedValue({ id: 'wo-1', tenantId: 't1', status: WorkOrderStatus.ASSIGNED });
    mockRepo.save.mockImplementation(wo => Promise.resolve(wo));

    const result = await service.startWork('t1', 'wo-1', 'tech-2');
    expect(result.status).toBe(WorkOrderStatus.IN_PROGRESS);
    expect(result.startedAt).toBeDefined();
  });

  it('should complete work order (to pending approval)', async () => {
    mockRepo.findOne.mockResolvedValue({ id: 'wo-1', tenantId: 't1', status: WorkOrderStatus.IN_PROGRESS });
    mockRepo.save.mockImplementation(wo => Promise.resolve(wo));

    const result = await service.complete('t1', 'wo-1', { completedBy: 'tech-2', resolutionNotes: 'Done' } as any);
    expect(result.status).toBe(WorkOrderStatus.PENDING_APPROVAL);
  });

  it('should approve work order and notify procurement', async () => {
    mockRepo.findOne.mockResolvedValue({ id: 'wo-1', tenantId: 't1', status: WorkOrderStatus.PENDING_APPROVAL });
    mockRepo.save.mockImplementation(wo => Promise.resolve(wo));

    const result = await service.approve('t1', 'wo-1', 'manager-1');
    expect(result.status).toBe(WorkOrderStatus.COMPLETED);
    expect(mockNotificationsService.notifyWOReadyForValidation).toHaveBeenCalledWith('t1', result.woNumber);
    expect(mockTimelineService.add).toHaveBeenCalled();
  });

  it('should reject approval when not in pending_approval', async () => {
    mockRepo.findOne.mockResolvedValue({ id: 'wo-1', tenantId: 't1', status: WorkOrderStatus.IN_PROGRESS });
    await expect(service.approve('t1', 'wo-1', 'manager-1')).rejects.toThrow(/cannot be approved/);
  });

  it('should cancel work order', async () => {
    mockRepo.findOne.mockResolvedValue({ id: 'wo-1', tenantId: 't1', status: WorkOrderStatus.DRAFT });
    mockRepo.save.mockImplementation(wo => Promise.resolve(wo));

    const result = await service.cancel('t1', 'wo-1', 'Not needed', 'user-1');
    expect(result.status).toBe(WorkOrderStatus.CANCELLED);
  });

  it('should list work orders with new filters', async () => {
    mockQueryBuilder.getManyAndCount.mockResolvedValue([[{ id: 'wo-1' }], 1]);

    const result = await service.findAll('t1', {
      page: 1, limit: 10, status: WorkOrderStatus.COMPLETED,
      isInvoiced: false, isVendorValidated: true,
    });
    expect(result.data).toHaveLength(1);
    expect(result.total).toBe(1);
    expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith('wo.isInvoiced = :isInvoiced', { isInvoiced: false });
    expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith('wo.isVendorValidated = :isVendorValidated', { isVendorValidated: true });
  });

  it('should mark vendor validated and notify finance', async () => {
    mockRepo.findOne.mockResolvedValue({ id: 'wo-1', tenantId: 't1', status: WorkOrderStatus.COMPLETED });
    mockRepo.save.mockImplementation(wo => Promise.resolve(wo));

    const result = await service.markVendorValidated('t1', 'wo-1', 'proc-1', 'Funmi');
    expect(result.isVendorValidated).toBe(true);
    expect(mockNotificationsService.notifyWOReadyForInvoice).toHaveBeenCalledWith('t1', result.woNumber);
  });

  it('should reject markVendorValidated when not in completed status', async () => {
    mockRepo.findOne.mockResolvedValue({ id: 'wo-1', tenantId: 't1', status: WorkOrderStatus.IN_PROGRESS });
    await expect(service.markVendorValidated('t1', 'wo-1', 'proc-1', 'Funmi')).rejects.toThrow(/Only completed/);
  });

  it('should reject markVendorValidated when already invoiced', async () => {
    mockRepo.findOne.mockResolvedValue({
      id: 'wo-1', tenantId: 't1', status: WorkOrderStatus.COMPLETED, isInvoiced: true,
    });
    await expect(service.markVendorValidated('t1', 'wo-1', 'proc-1', 'Funmi')).rejects.toThrow(/already-invoiced/);
  });

  it('should queue invoice generation job when generating', async () => {
    mockRepo.findOne.mockResolvedValue({
      id: 'wo-1', tenantId: 't1', status: WorkOrderStatus.COMPLETED,
      isVendorValidated: true, isInvoiced: false,
    });

    const result = await service.generateInvoice('t1', 'wo-1', 'finance-1', 'Yetunde');
    expect(result.jobId).toBe('job-1');
    expect(result.message).toMatch(/queued/i);
    expect(mockQueue.add).toHaveBeenCalledWith('generate-invoice', expect.objectContaining({
      workOrderId: 'wo-1', tenantId: 't1',
    }));
  });

  it('should reject generateInvoice when not vendor-validated', async () => {
    mockRepo.findOne.mockResolvedValue({
      id: 'wo-1', tenantId: 't1', status: WorkOrderStatus.COMPLETED,
      isVendorValidated: false,
    });
    await expect(service.generateInvoice('t1', 'wo-1', 'finance-1', 'Yetunde')).rejects.toThrow(/vendor-validated/);
  });

  it('should reject generateInvoice when already invoiced', async () => {
    mockRepo.findOne.mockResolvedValue({
      id: 'wo-1', tenantId: 't1', status: WorkOrderStatus.COMPLETED,
      isVendorValidated: true, isInvoiced: true,
    });
    await expect(service.generateInvoice('t1', 'wo-1', 'finance-1', 'Yetunde')).rejects.toThrow(/already invoiced/);
  });
});
