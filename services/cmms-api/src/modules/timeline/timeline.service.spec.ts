import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { TimelineService } from './timeline.service';
import {
  DocumentTimeline, TimelineEntityType, TimelineAction,
} from '../../database/entities/document-timeline.entity';

const mockRepo = {
  create: jest.fn(),
  save: jest.fn(),
  findOne: jest.fn(),
  find: jest.fn().mockResolvedValue([]),
  createQueryBuilder: jest.fn(() => ({
    where: jest.fn().mockReturnThis(),
    andWhere: jest.fn().mockReturnThis(),
    orderBy: jest.fn().mockReturnThis(),
    getMany: jest.fn().mockResolvedValue([]),
  })),
};

describe('TimelineService', () => {
  let service: TimelineService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TimelineService,
        { provide: getRepositoryToken(DocumentTimeline), useValue: mockRepo },
      ],
    }).compile();

    service = module.get<TimelineService>(TimelineService);
    jest.clearAllMocks();
  });

  const buildEntry = (overrides: Partial<DocumentTimeline> = {}): DocumentTimeline => ({
    id: 'tl-1',
    tenantId: 't1',
    entityType: TimelineEntityType.WORK_REQUEST,
    entityId: 'wr-1',
    action: TimelineAction.SUBMITTED,
    actorId: 'u1',
    actorName: 'Chidi',
    actorRole: '' as any,
    oldStatus: '' as any,
    newStatus: '' as any,
    comment: '' as any,
    metadata: {} as any,
    createdAt: new Date(),
    ...overrides,
  } as any);

  describe('add', () => {
    it('creates and saves a timeline entry', async () => {
      const entry = buildEntry();
      mockRepo.create.mockReturnValue(entry);
      mockRepo.save.mockResolvedValue(entry);

      const result = await service.add({
        tenantId: 't1',
        entityType: TimelineEntityType.WORK_REQUEST,
        entityId: 'wr-1',
        action: TimelineAction.SUBMITTED,
        actorId: 'u1',
        actorName: 'Chidi',
        comment: 'submitted',
      });

      expect(result).toEqual(entry);
      expect(mockRepo.create).toHaveBeenCalled();
      expect(mockRepo.save).toHaveBeenCalled();
    });
  });

  describe('getForEntity', () => {
    it('returns timeline entries for entity ordered DESC by createdAt', async () => {
      const entries = [buildEntry({ action: TimelineAction.SUBMITTED }), buildEntry({ action: TimelineAction.APPROVED })];
      mockRepo.find.mockResolvedValue(entries);

      const result = await service.getForEntity('t1', TimelineEntityType.WORK_REQUEST, 'wr-1');

      expect(result).toHaveLength(2);
      expect(mockRepo.find).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { tenantId: 't1', entityType: TimelineEntityType.WORK_REQUEST, entityId: 'wr-1' },
          order: { createdAt: 'DESC' },
        }),
      );
    });

    it('returns empty array if no entries', async () => {
      mockRepo.find.mockResolvedValue([]);
      const result = await service.getForEntity('t1', TimelineEntityType.WORK_ORDER, 'wo-1');
      expect(result).toEqual([]);
    });
  });

  describe('getForEntities', () => {
    it('returns grouped results keyed by entityId', async () => {
      const e1 = buildEntry({ entityId: 'wr-1' });
      const e2 = buildEntry({ entityId: 'wr-2' });
      mockRepo.createQueryBuilder.mockReturnValue({
        where: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        getMany: jest.fn().mockResolvedValue([e1, e2]),
      } as any);

      const result = await service.getForEntities('t1', TimelineEntityType.WORK_REQUEST, ['wr-1', 'wr-2']);

      expect(result['wr-1']).toHaveLength(1);
      expect(result['wr-2']).toHaveLength(1);
    });

    it('returns empty object for empty input array', async () => {
      const result = await service.getForEntities('t1', TimelineEntityType.WORK_REQUEST, []);
      expect(result).toEqual({});
    });

    it('initializes empty arrays for entityIds with no entries', async () => {
      mockRepo.createQueryBuilder.mockReturnValue({
        where: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        getMany: jest.fn().mockResolvedValue([]),
      } as any);

      const result = await service.getForEntities('t1', TimelineEntityType.WORK_REQUEST, ['wr-1', 'wr-2']);

      expect(result['wr-1']).toEqual([]);
      expect(result['wr-2']).toEqual([]);
    });
  });
});
