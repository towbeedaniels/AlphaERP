const colors: Record<string, string> = {
  open: 'bg-blue-100 text-blue-800', assigned: 'bg-yellow-100 text-yellow-800',
  in_progress: 'bg-indigo-100 text-indigo-800', completed: 'bg-green-100 text-green-800',
  approved: 'bg-emerald-100 text-emerald-800', cancelled: 'bg-red-100 text-red-800',
  low: 'bg-gray-100 text-gray-800', medium: 'bg-blue-100 text-blue-800',
  high: 'bg-orange-100 text-orange-800', critical: 'bg-red-100 text-red-800',
  operational: 'bg-green-100 text-green-800', under_maintenance: 'bg-yellow-100 text-yellow-800',
  broken: 'bg-red-100 text-red-800', decommissioned: 'bg-gray-100 text-gray-800',
};

export default function StatusBadge({ status }: { status: string }) {
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${colors[status] || 'bg-gray-100'}`}>
      {status.replace('_', ' ')}
    </span>
  );
}
