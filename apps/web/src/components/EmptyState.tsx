import { Inbox } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

export default function EmptyState({
  title = 'No data found',
  description = 'There are no items to display.',
  action,
  icon: Icon = Inbox,
}: {
  title?: string; description?: string;
  action?: { label: string; onClick: () => void };
  icon?: LucideIcon;
}) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <Icon className="w-12 h-12 text-gray-300 mb-4" />
      <h3 className="text-lg font-medium text-gray-900">{title}</h3>
      <p className="text-sm text-gray-500 mt-1 max-w-sm">{description}</p>
      {action && (
        <button onClick={action.onClick} className="mt-4 bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition">
          {action.label}
        </button>
      )}
    </div>
  );
}
