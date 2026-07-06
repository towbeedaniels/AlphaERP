import {
  Controller, Get, Post, Param, Query, Headers, Body, ParseUUIDPipe, HttpCode, HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { NotificationsService } from './notifications.service';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('Notifications')
@ApiBearerAuth()
@Controller({ path: 'notifications', version: '1' })
export class NotificationsController {
  constructor(private readonly service: NotificationsService) {}

  @Get()
  @ApiOperation({ summary: 'Get user notifications' })
  getUserNotifications(
    @Headers('X-Tenant-ID') tenantId: string,
    @CurrentUser('id') userId: string,
    @Query() query: any,
  ) {
    return this.service.getUserNotifications(tenantId, userId, query);
  }

  @Get('unread-count')
  @ApiOperation({ summary: 'Get unread notification count' })
  getUnreadCount(
    @Headers('X-Tenant-ID') tenantId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.service.getUnreadCount(tenantId, userId);
  }

  @Post(':id/read')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Mark notification as read' })
  markAsRead(
    @Headers('X-Tenant-ID') tenantId: string,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.service.markAsRead(tenantId, id);
  }

  @Post('read-all')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Mark all notifications as read' })
  markAllAsRead(
    @Headers('X-Tenant-ID') tenantId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.service.markAllAsRead(tenantId, userId);
  }
}
