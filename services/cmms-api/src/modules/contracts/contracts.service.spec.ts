import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { ContractsService } from './contracts.service';
import { Contract, ContractType, ContractStatus } from '../../database/entities/contract.entity';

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
  find: jest.fn(),
  count: jest.fn().mockResolvedValue(0),
  createQueryBuilder: jest.fn(() => mockQueryBuilder),
};

describe('ContractsService', () => {
  let service: ContractsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ContractsService,
        { provide: getRepositoryToken(Contract), useValue: mockRepo },
      ],
    }).compile();

    service = module.get<ContractsService>(ContractsService);
    jest.clearAllMocks();
  });

  it('should create contract', async () => {
    const dto = { tenantId: 't1', name: 'Maint Contract', type: ContractType.FIXED_PRICE, startDate: new Date(), endDate: new Date() };
    const saved = { id: 'c1', contractNumber: 'CTR-2026-0001', status: ContractStatus.DRAFT, ...dto };
    mockRepo.create.mockReturnValue(saved);
    mockRepo.save.mockResolvedValue(saved);

    const result = await service.create(dto as any);
    expect(result.contractNumber).toMatch(/^CTR-/);
  });

  it('should activate contract', async () => {
    const contract = { id: 'c1', tenantId: 't1', status: ContractStatus.PENDING_APPROVAL };
    mockRepo.findOne.mockResolvedValue(contract);
    mockRepo.save.mockImplementation(c => Promise.resolve({ ...c, status: ContractStatus.ACTIVE }));

    const result = await service.activate('t1', 'c1', 'manager-1');
    expect(result.status).toBe(ContractStatus.ACTIVE);
  });

  it('should throw if contract not found', async () => {
    mockRepo.findOne.mockResolvedValue(null);
    await expect(service.findOne('t1', 'nonexistent')).rejects.toThrow('Contract not found');
  });

  it('should check SLA and return breaches', async () => {
    mockRepo.findOne.mockResolvedValue({
      id: 'c1',
      tenantId: 't1',
      slaRules: [{ priority: 'high', responseTimeMinutes: 120, resolutionTimeMinutes: 480 }],
      penaltyRules: [{ condition: 'sla_breach', penaltyType: 'credit_percent', penaltyValue: 5 }],
      contractValue: 100000,
    });
    const result = await service.checkSLA('t1', 'c1', 'high', 300);
    expect(result.breached).toBe(true);
    expect(result.totalPenalty).toBeGreaterThan(0);
  });

  it('should list contracts', async () => {
    mockQueryBuilder.getManyAndCount.mockResolvedValue([[{ id: 'c1' }], 1]);

    const result = await service.findAll('t1', { page: 1, limit: 10 });
    expect(result.data).toHaveLength(1);
  });
});
