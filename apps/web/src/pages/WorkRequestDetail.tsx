import { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Edit3, Send, UserCheck, FileText, X, Check } from 'lucide-react';
import * as wrApi from '../api/workRequests';
import * as approvalApi from '../api/approval';
import type { WorkRequest, EligibleApprover } from '../types';
import StatusBadge from '../components/StatusBadge';
import Timeline from '../components/Timeline';
import ConfirmDialog from '../components/ConfirmDialog';
import { listEligibleApprovers } from '../api/approval';
import { useAuth } from '../auth/AuthContext';

export default function WorkRequestDetail() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const [wr, setWr] = useState<WorkRequest | null>(null);
  const [loading, setLoading] = useState(true);
  const [chain, setChain] = useState<any[]>([]);
  const [hodApprovers, setHodApprovers] = useState<EligibleApprover[]>([]);
  const [mdApprovers, setMdApprovers] = useState<EligibleApprover[]>([]);
  const [assignModal, setAssignModal] = useState<{ recordId: string; level: number } | null>(null);
  const [decisionModal, setDecisionModal] = useState<{ recordId: string; action: 'approve' | 'reject' } | null>(null);
  const [reviewModal, setReviewModal] = useState<{ stage: 'cp' | 'audit'; accept: boolean } | null>(null);
  const [convertDialog, setConvertDialog] = useState(false);
  const [comment, setComment] = useState('');
  const [error, setError] = useState('');

  const fetch = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    try {
      const data = await wrApi.getWorkRequest(id);
      setWr(data);
      const c = await wrApi.getWorkRequestApprovalChain(id);
      setChain(c);
    } catch {} finally { setLoading(false); }
  }, [id]);

  useEffect(() => { fetch(); }, [fetch]);
  useEffect(() => {
    listEligibleApprovers('hod').then(setHodApprovers).catch(() => {});
    listEligibleApprovers('md').then(setMdApprovers).catch(() => {});
  }, []);

  const refresh = () => fetch();

  if (loading || !wr) {
    return <div className="p-8 text-center text-gray-500">Loading...</div>;
  }

  const isRequester = wr.requesterId === user?.id;
  const canEdit = ['draft', 'submitted', 'under_cp_review', 'under_audit_review'].includes(wr.status);
  const pendingReview = chain.find(r => r.status === 'pending');

  const handleSubmit = async () => {
    try {
      await wrApi.submitWorkRequest(wr.id, { actorId: user!.id, actorName: `${user!.firstName} ${user!.lastName}` });
      refresh();
    } catch (err: any) { setError(err?.response?.data?.message || 'Failed'); }
  };

  const handleReview = async () => {
    if (!reviewModal) return;
    try {
      if (reviewModal.stage === 'cp') {
        await wrApi.cpReviewWorkRequest(wr.id, {
          actorId: user!.id, actorName: `${user!.firstName} ${user!.lastName}`,
          accept: reviewModal.accept, comment,
        });
      } else {
        await wrApi.auditReviewWorkRequest(wr.id, {
          actorId: user!.id, actorName: `${user!.firstName} ${user!.lastName}`,
          accept: reviewModal.accept, comment,
        });
      }
      setReviewModal(null); setComment('');
      refresh();
    } catch (err: any) { setError(err?.response?.data?.message || 'Failed'); }
  };

  const handleAssign = async (recordId: string, approverId: string, approverName: string) => {
    try {
      await approvalApi.assignApprover(recordId, { approverId, approverName });
      setAssignModal(null);
      refresh();
    } catch (err: any) { setError(err?.response?.data?.message || 'Failed'); }
  };

  const handleDecision = async () => {
    if (!decisionModal) return;
    try {
      if (decisionModal.action === 'approve') {
        await approvalApi.approveRecord(decisionModal.recordId, {
          deciderId: user!.id, deciderName: `${user!.firstName} ${user!.lastName}`, comment,
        });
      } else {
        await approvalApi.rejectRecord(decisionModal.recordId, {
          deciderId: user!.id, deciderName: `${user!.firstName} ${user!.lastName}`, reason: comment,
        });
      }
      setDecisionModal(null); setComment('');
      refresh();
    } catch (err: any) { setError(err?.response?.data?.message || 'Failed'); }
  };

  const handleConvert = async () => {
    try {
      await wrApi.convertWorkRequest(wr.id, user!.id);
      setConvertDialog(false);
      refresh();
    } catch (err: any) { setError(err?.response?.data?.message || 'Failed'); }
  };

  const eligibleList = assignModal?.level === 1 ? hodApprovers : mdApprovers;

  return (
    <div className="space-y-6">
      <div>
        <Link to="/work-requests" className="flex items-center gap-1 text-sm text-gray-600 hover:text-primary-700 mb-3">
          <ArrowLeft className="w-4 h-4" /> Back to Work Requests
        </Link>
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold text-gray-900">{wr.title}</h1>
              <StatusBadge status={wr.status} />
              <StatusBadge status={wr.priority} />
            </div>
            <p className="text-gray-500 mt-1 text-sm">{wr.wrNumber} · {wr.requesterName} · {new Date(wr.createdAt).toLocaleString()}</p>
          </div>
          <div className="flex gap-2">
            {isRequester && wr.status === 'draft' && (
              <button onClick={handleSubmit} className="flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-lg text-sm font-medium">
                <Send className="w-4 h-4" /> Submit
              </button>
            )}
            {wr.status === 'approved' && (
              <button onClick={() => setConvertDialog(true)} className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg text-sm font-medium">
                <FileText className="w-4 h-4" /> Convert to Work Order
              </button>
            )}
          </div>
        </div>
      </div>

      {error && <div className="bg-red-50 text-red-700 px-4 py-2 rounded text-sm">{error}</div>}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h2 className="text-sm font-semibold text-gray-900 mb-3">Description</h2>
            <p className="text-sm text-gray-700 whitespace-pre-wrap">{wr.description}</p>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h2 className="text-sm font-semibold text-gray-900 mb-3">Approval Chain</h2>
            {chain.length === 0 ? (
              <p className="text-sm text-gray-500">No approval chain yet — created when audit review is accepted.</p>
            ) : (
              <ol className="space-y-3">
                {chain.map((r: any) => {
                  const approverList = r.level === 1 ? hodApprovers : mdApprovers;
                  return (
                    <li key={r.id} className={`p-3 rounded-lg border ${
                      r.status === 'approved' ? 'border-green-200 bg-green-50'
                      : r.status === 'rejected' || r.status === 'skipped' ? 'border-red-200 bg-red-50'
                      : r.status === 'pending' ? 'border-blue-200 bg-blue-50' : 'border-gray-200'
                    }`}>
                      <div className="flex items-start justify-between">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-medium text-sm">Level {r.level}: {r.levelName.replace(/_/g, ' ')}</span>
                            <StatusBadge status={r.status} />
                          </div>
                          <div className="text-xs text-gray-500 mt-1">
                            Required role: <span className="font-mono">{r.requiredRole}</span>
                          </div>
                          {r.assignedApproverName && (
                            <div className="text-xs text-gray-700 mt-1">
                              Approver: <span className="font-medium">{r.assignedApproverName}</span>
                            </div>
                          )}
                          {r.comment && (
                            <div className="text-xs text-gray-600 mt-1 italic">"{r.comment}"</div>
                          )}
                        </div>
                        {r.status === 'pending' && !r.assignedApproverId && (
                          <button onClick={() => setAssignModal({ recordId: r.id, level: r.level })}
                            className="text-xs bg-white border border-gray-300 hover:bg-gray-50 px-3 py-1 rounded">
                            Assign Approver
                          </button>
                        )}
                        {r.status === 'pending' && r.assignedApproverId === user?.id && (
                          <div className="flex gap-2">
                            <button onClick={() => { setDecisionModal({ recordId: r.id, action: 'approve' }); setComment(''); }}
                              className="flex items-center gap-1 text-xs bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded">
                              <Check className="w-3 h-3" /> Approve
                            </button>
                            <button onClick={() => { setDecisionModal({ recordId: r.id, action: 'reject' }); setComment(''); }}
                              className="flex items-center gap-1 text-xs bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded">
                              <X className="w-3 h-3" /> Reject
                            </button>
                          </div>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ol>
            )}
          </div>

          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h2 className="text-sm font-semibold text-gray-900 mb-4">Timeline</h2>
            <Timeline entityType="work_request" entityId={wr.id} />
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h2 className="text-sm font-semibold text-gray-900 mb-3">Details</h2>
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between"><dt className="text-gray-500">Type</dt><dd className="capitalize">{wr.type}</dd></div>
              <div className="flex justify-between"><dt className="text-gray-500">Site ID</dt><dd className="font-mono text-xs">{wr.siteId.slice(0, 8)}…</dd></div>
              <div className="flex justify-between"><dt className="text-gray-500">Client ID</dt><dd className="font-mono text-xs">{wr.clientId.slice(0, 8)}…</dd></div>
              <div className="flex justify-between"><dt className="text-gray-500">Estimated</dt><dd>₦{wr.estimatedAmount.toLocaleString()}</dd></div>
              {wr.approvedAmount > 0 && wr.approvedAmount !== wr.estimatedAmount && (
                <div className="flex justify-between"><dt className="text-gray-500">Approved</dt><dd>₦{wr.approvedAmount.toLocaleString()}</dd></div>
              )}
              {wr.convertedToId && (
                <div className="pt-2 mt-2 border-t border-gray-100">
                  <div className="text-xs text-gray-500">Converted to:</div>
                  <Link to={`/work-orders/${wr.convertedToId}`} className="text-sm text-primary-600 hover:underline">{wr.convertedToType}</Link>
                </div>
              )}
            </dl>
          </div>

          {(wr.cpReviewerId || wr.auditorId) && (
            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <h2 className="text-sm font-semibold text-gray-900 mb-3">Reviewers</h2>
              <div className="space-y-2 text-sm">
                {wr.cpReviewerId && (
                  <div className="flex justify-between items-center">
                    <span className="text-gray-500">CP Reviewer</span>
                    <span className="text-xs font-mono">{wr.cpReviewerId.slice(0, 8)}…</span>
                  </div>
                )}
                {wr.auditorId && (
                  <div className="flex justify-between items-center">
                    <span className="text-gray-500">Auditor</span>
                    <span className="text-xs font-mono">{wr.auditorId.slice(0, 8)}…</span>
                  </div>
                )}
              </div>
              {(wr.status === 'under_cp_review' || wr.status === 'submitted' || wr.status === 'under_audit_review') && (
                <div className="flex gap-2 mt-4">
                  {(wr.status === 'under_cp_review' || wr.status === 'submitted') && (
                    <>
                      <button onClick={() => { setReviewModal({ stage: 'cp', accept: true }); setComment(''); }}
                        className="flex-1 flex items-center justify-center gap-1 text-xs bg-green-600 hover:bg-green-700 text-white px-3 py-1.5 rounded">
                        <Check className="w-3 h-3" /> CP Accept
                      </button>
                      <button onClick={() => { setReviewModal({ stage: 'cp', accept: false }); setComment(''); }}
                        className="flex-1 flex items-center justify-center gap-1 text-xs bg-red-600 hover:bg-red-700 text-white px-3 py-1.5 rounded">
                        <X className="w-3 h-3" /> CP Reject
                      </button>
                    </>
                  )}
                  {wr.status === 'under_audit_review' && (
                    <>
                      <button onClick={() => { setReviewModal({ stage: 'audit', accept: true }); setComment(''); }}
                        className="flex-1 flex items-center justify-center gap-1 text-xs bg-green-600 hover:bg-green-700 text-white px-3 py-1.5 rounded">
                        <Check className="w-3 h-3" /> Audit Accept
                      </button>
                      <button onClick={() => { setReviewModal({ stage: 'audit', accept: false }); setComment(''); }}
                        className="flex-1 flex items-center justify-center gap-1 text-xs bg-red-600 hover:bg-red-700 text-white px-3 py-1.5 rounded">
                        <X className="w-3 h-3" /> Audit Reject
                      </button>
                    </>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {assignModal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6">
            <h3 className="text-lg font-semibold mb-1">Assign Approver (Level {assignModal.level})</h3>
            <p className="text-sm text-gray-500 mb-4">
              {assignModal.level === 1 ? 'HODs available' : 'MDs available'}
              {' '}— filtered list of eligible approvers.
            </p>
            <div className="space-y-2">
              {eligibleList.map(u => (
                <button key={u.id} onClick={() => handleAssign(assignModal.recordId, u.id, u.fullName)}
                  className="w-full text-left p-3 border border-gray-200 rounded-lg hover:bg-gray-50 hover:border-primary-300 transition">
                  <div className="font-medium text-sm">{u.fullName}</div>
                  <div className="text-xs text-gray-500">{u.email}</div>
                </button>
              ))}
            </div>
            <button onClick={() => setAssignModal(null)} className="mt-4 w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-lg">Cancel</button>
          </div>
        </div>
      )}

      {decisionModal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6">
            <h3 className="text-lg font-semibold mb-1">
              {decisionModal.action === 'approve' ? 'Approve Request' : 'Reject Request'}
            </h3>
            <p className="text-sm text-gray-500 mb-4">
              {decisionModal.action === 'approve' ? 'Add an optional comment.' : 'Provide a reason for rejection.'}
            </p>
            <textarea rows={3} value={comment} onChange={e => setComment(e.target.value)}
              placeholder={decisionModal.action === 'approve' ? 'Optional comment...' : 'Reason for rejection...'}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm mb-4" />
            <div className="flex gap-3">
              <button onClick={() => { setDecisionModal(null); setComment(''); }}
                className="flex-1 px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-lg">Cancel</button>
              <button onClick={handleDecision}
                className={`flex-1 px-4 py-2 text-sm font-medium text-white rounded-lg ${
                  decisionModal.action === 'approve'
                    ? 'bg-green-600 hover:bg-green-700'
                    : 'bg-red-600 hover:bg-red-700'
                }`}>
                {decisionModal.action === 'approve' ? 'Approve' : 'Reject'}
              </button>
            </div>
          </div>
        </div>
      )}

      {reviewModal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6">
            <h3 className="text-lg font-semibold mb-1">
              {reviewModal.stage === 'cp' ? 'CP Review' : 'Audit Review'} — {reviewModal.accept ? 'Accept' : 'Reject'}
            </h3>
            <p className="text-sm text-gray-500 mb-4">
              {reviewModal.accept
                ? 'Add an optional note.'
                : 'Please explain why this is being rejected.'}
            </p>
            <textarea rows={3} value={comment} onChange={e => setComment(e.target.value)}
              required={!reviewModal.accept}
              placeholder={reviewModal.accept ? 'Comment (optional)...' : 'Reason for rejection (required)...'}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm mb-4" />
            <div className="flex gap-3">
              <button onClick={() => { setReviewModal(null); setComment(''); }}
                className="flex-1 px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-lg">Cancel</button>
              <button onClick={handleReview}
                disabled={!reviewModal.accept && !comment.trim()}
                className={`flex-1 px-4 py-2 text-sm font-medium text-white rounded-lg disabled:opacity-50 ${
                  reviewModal.accept ? 'bg-green-600 hover:bg-green-700' : 'bg-red-600 hover:bg-red-700'
                }`}>
                Submit
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={convertDialog}
        title="Convert to Work Order"
        message="This will create a Work Order from this approved request. The Work Order will be in draft status and can be assigned to a technician."
        confirmLabel="Convert"
        onConfirm={handleConvert}
        onCancel={() => setConvertDialog(false)}
      />
    </div>
  );
}
