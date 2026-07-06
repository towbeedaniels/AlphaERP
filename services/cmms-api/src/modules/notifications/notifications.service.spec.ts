import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { getQueueToken } from '@nestjs/bull';
import { Repository } from 'typeorm';
import { NotificationsService } from './notifications.service';
import { EmailProvider } from './providers/email.provider';
import { SmsProvider } from './providers/sms.provider';
import { PushProvider } from './providers/push.provider';
import { Notification, NotificationChannel, NotificationEvent, NotificationStatus } from '../../database/entities/notification.entity';
import { User } from '../../database/entities/user.entity';

const mockNotif = {
  id: 'notif-1',
  tenantId: 'tenant-1',
  userId: 'user-1',
  event: NotificationEvent.WO_ASSIGNED,
  channel: NotificationChannel.IN_APP,
  status: NotificationStatus.PENDING,
  title: 'Test',
  body: 'Test body',
  createdAt: new Date(),
};

const mockRepo = {
  create: jest.fn().mockReturnValue(mockNotif),
  save: jest.fn().mockResolvedValue(mockNotif),
  findOne: jest.fn().mockResolvedValue(mockNotif),
  find: jest.fn().mockResolvedValue([mockNotif]),
  update: jest.fn().mockResolvedValue({ affected: 1 }),
  count: jest.fn().mockResolvedValue(5),
  createQueryBuilder: jest.fn(() => ({
    where: jest.fn().mockReturnThis(),
    andWhere: jest.fn().mockReturnThis(),
    orderBy: jest.fn().mockReturnThis(),
    skip: jest.fn().mockReturnThis(),
    take: jest.fn().mockReturnThis(),
    getManyAndCount: jest.fn().mockResolvedValue([[mockNotif], 1]),
  })),
};

const mockQueue = { add: jest.fn().mockResolvedValue({ id: 'job-1' }) };
const mockUserRepo = {
  find: jest.fn().mockResolvedValue([]),
};

describe('NotificationsService', () => {
  let service: NotificationsService;
  let repo: Repository<Notification>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        NotificationsService,
        { provide: getRepositoryToken(Notification), useValue: mockRepo },
        { provide: getRepositoryToken(User), useValue: mockUserRepo },
        { provide: getQueueToken('notifications'), useValue: mockQueue },
        { provide: EmailProvider, useValue: { send: jest.fn().mockResolvedValue(true) } },
        { provide: SmsProvider, useValue: { send: jest.fn().mockResolvedValue(true) } },
        { provide: PushProvider, useValue: { send: jest.fn().mockResolvedValue(true) } },
      ],
    }).compile();

    service = module.get<NotificationsService>(NotificationsService);
    repo = module.get(getRepositoryToken(Notification));
  });

  it('should create and queue notification', async () => {
    const result = await service.send({
      tenantId: 'tenant-1',
      event: NotificationEvent.WO_ASSIGNED,
      channel: NotificationChannel.IN_APP,
      title: 'Test',
      body: 'Test body',
    });
    expect(result).toBeDefined();
    expect(mockRepo.create).toHaveBeenCalled();
    expect(mockRepo.save).toHaveBeenCalled();
    expect(mockQueue.add).toHaveBeenCalledWith('deliver', { notificationId: 'notif-1' }, expect.any(Object));
  });

  it('should deliver in-app notification immediately', async () => {
    await service.deliver('notif-1');
    expect(mockRepo.findOne).toHaveBeenCalledWith({ where: { id: 'notif-1' } });
    expect(mockRepo.save).toHaveBeenCalled();
  });

  it('should get user notifications with pagination', async () => {
    const result = await service.getUserNotifications('tenant-1', 'user-1', { page: 1, limit: 10 });
    expect(result.data).toHaveLength(1);
    expect(result.total).toBe(1);
  });

  it('should mark notification as read', async () => {
    await service.markAsRead('tenant-1', 'notif-1');
    expect(mockRepo.update).toHaveBeenCalledWith(
      { id: 'notif-1', tenantId: 'tenant-1' },
      { status: NotificationStatus.READ, readAt: expect.any(Date) },
    );
  });

  it('should mark all as read', async () => {
    await service.markAllAsRead('tenant-1', 'user-1');
    expect(mockRepo.update).toHaveBeenCalled();
  });

  it('should return unread count', async () => {
    const count = await service.getUnreadCount('tenant-1', 'user-1');
    expect(count).toBe(5);
  });
});
