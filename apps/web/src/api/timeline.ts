import api from './client';
import type { DocumentTimelineEntry, TimelineEntityType } from '../types';

export const getTimeline = async (
  entityType: TimelineEntityType, entityId: string,
): Promise<DocumentTimelineEntry[]> => {
  const { data } = await api.get(`/timeline/${entityType}/${entityId}`);
  return data;
};
