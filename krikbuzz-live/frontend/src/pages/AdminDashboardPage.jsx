import { useEffect, useState } from 'react';
import {
  Users,
  ShieldCheck,
  PlusCircle,
  Trophy,
  LogOut,
  AlertCircle,
  Play,
  Square,
  Pencil,
  Trash2,
  BarChart3,
  Search,
  X,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../layouts/DashboardLayout';
import { useAuth } from '../hooks/useAuth';
import { authService } from '../services/authService';
import { matchService } from '../services/matchService';
import { scorecardService } from '../services/scorecardService';

export default function AdminDashboardPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const [matchForm, setMatchForm] = useState({
    teamA: '',
    teamB: '',
    venue: '',
    oversLimit: 5,
    playersPerSide: 6,
    status: 'UPCOMING',
  });
  const [creating, setCreating] = useState(false);

  const [editingMatch, setEditingMatch] = useState(null);
  const [savingEdit, setSavingEdit] = useState(false);
  const [demoBusy, setDemoBusy] = useState(false);

  const [matchSearch, setMatchSearch] = useState('');
  const [matchFilter, setMatchFilter] = useState('ALL');

  const [statsModal, setStatsModal] = useState({ open: false, loading: false, scorecard: null, match: null });

  const loadAdminData = async () => {
    try {
      setLoading(true);
      const res = await authService.getAdminOverview();
      setData(res);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load admin overview.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAdminData();
  }, []);

  const flashSuccess = (msg) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(''), 3500);
  };

  const handleCreateMatch = async (e) => {
    e.preventDefault();
    setError('');
    try {
      setCreating(true);
      await matchService.createMatch(matchForm);
      setMatchForm({
        teamA: '',
        teamB: '',
        venue: '',
        oversLimit: 5,
        playersPerSide: 6,
        status: 'UPCOMING',
      });
      flashSuccess('Match created in PostgreSQL.');
      await loadAdminData();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not create match.');
    } finally {
      setCreating(false);
    }
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editingMatch) return;
    setError('');
    try {
      setSavingEdit(true);
      await matchService.updateMatch(editingMatch.id, editingMatch);
      setEditingMatch(null);
      flashSuccess('Match updated.');
      await loadAdminData();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not update match.');
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDeleteMatch = async (matchId) => {
    setError('');
    try {
      await matchService.deleteMatch(matchId);
      flashSuccess('Match deleted.');
      await loadAdminData();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not delete match.');
    }
  };

  const handleStatusChange = async (matchId, status) => {
    try {
      await matchService.updateMatchStatus(matchId, status);
      await loadAdminData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update match status.');
    }
  };

  const handleToggleDemo = async () => {
    setError('');
    try {
      setDemoBusy(true);
      if (data?.demoRunning) {
        await matchService.stopDemoMatch();
        flashSuccess('Demo match simulator stopped.');
      } else {
        await matchService.startDemoMatch();
        flashSuccess('Demo match simulator started.');
      }
      await loadAdminData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to toggle demo simulator.');
    } finally {
      setDemoBusy(false);
    }
  };

  const handleViewStats = async (match) => {
    setStatsModal({ open: true, loading: true, scorecard: null, match });
    try {
      const sc = await scorecardService.getMatchScorecard(match.id);
      setStatsModal({ open: true, loading: false, scorecard: sc, match });
    } catch (err) {
      setStatsModal({ open: false, loading: false, scorecard: null, match: null });
      setError(err.response?.data?.message || 'Failed to load match statistics.');
    }
  };

  const handleRoleToggle = async (targetUser) => {
    setError('');
    const nextRole = targetUser.role === 'ADMIN' ? 'FAN' : 'ADMIN';
    try {
      await authService.updateUserRole(targetUser.id, nextRole);
      flashSuccess(`Updated ${targetUser.name} to ${nextRole}.`);
      await loadAdminData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update user role.');
    }
  };

  const handleDeleteUser = async (targetUser) => {
    setError('');
    try {
      await authService.deleteUser(targetUser.id);
      flashSuccess(`Removed user ${targetUser.name}.`);
      await loadAdminData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete user.');
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const filteredMatches = (data?.matches || []).filter((m) => {
    const matchesStatus = matchFilter === 'ALL' || m.status === matchFilter;
    const q = matchSearch.trim().toLowerCase();
    const matchesQuery =
      !q ||
      (m.teamA || '').toLowerCase().includes(q) ||
      (m.teamB || '').toLowerCase().includes(q) ||
      (m.venue || '').toLowerCase().includes(q);
    return matchesStatus && matchesQuery;
  });

  return (
    <DashboardLayout title="Admin Command" subtitle="Krikbuzz Live • Role: ADMIN">
      <div className="mx-auto max-w-6xl space-y-6 overflow-x-hidden">
        {error && (
          <div className="flex items-center gap-2 rounded-xl border border-[#60A5FA]/40 bg-[#60A5FA]/15 px-4 py-3 text-sm text-[#60A5FA]">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {successMsg && (
          <div className="rounded-xl border border-[#60A5FA]/40 bg-[#60A5FA]/15 px-4 py-3 text-sm font-semibold text-teal-700 dark:text-[#60A5FA]">
            {successMsg}
          </div>
        )}

        {/* Admin Header + Demo Match Controls */}
        <div className="arena-card relative overflow-hidden rounded-3xl p-6">
          <div className="arena-gradient-line absolute inset-x-0 top-0 h-[3px]" />
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#60A5FA]/20 text-[#60A5FA]">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <div>
                <h2 className="font-display text-xl font-bold text-[#030926] dark:text-white">
                  {user?.name} (Administrator)
                </h2>
                <p className="text-xs text-slate-200/70 dark:text-[#B8C5D8]">{user?.email}</p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                disabled={demoBusy}
                onClick={handleToggleDemo}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition ${
                  data?.demoRunning
                    ? 'border border-[#60A5FA]/50 bg-[#60A5FA]/20 text-[#60A5FA]'
                    : 'arena-btn-primary'
                }`}
              >
                {data?.demoRunning ? <Square className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                {demoBusy
                  ? 'Updating...'
                  : data?.demoRunning
                    ? 'Stop Demo Match'
                    : 'Start Demo Match'}
              </button>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-2 rounded-xl border border-[#60A5FA]/40 bg-[#60A5FA]/15 px-4 py-2 text-sm font-bold text-[#60A5FA]"
              >
                <LogOut className="h-4 w-4" />
                Logout
              </button>
            </div>
          </div>
        </div>

        {/* Summary Stats */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: 'Total Users', value: data?.stats?.totalUsers, color: 'text-[#60A5FA] dark:text-[#B8C5D8]' },
            { label: 'Fan Accounts', value: data?.stats?.fanCount, color: 'text-[#60A5FA]' },
            { label: 'Admin Accounts', value: data?.stats?.adminCount, color: 'text-[#60A5FA]' },
            { label: 'Total Matches', value: data?.stats?.totalMatches, color: 'text-[#60A5FA]' },
          ].map((stat) => (
            <div key={stat.label} className="arena-card rounded-2xl p-5">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-200/70 dark:text-[#B8C5D8]/70">
                {stat.label}
              </p>
              <p className={`mt-2 font-display text-3xl font-bold ${stat.color}`}>
                {loading ? '—' : stat.value ?? 0}
              </p>
            </div>
          ))}
        </div>

        {/* Create Match + Match Management */}
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="arena-card rounded-2xl p-6 lg:col-span-5">
            <div className="flex items-center gap-2">
              <PlusCircle className="h-5 w-5 text-[#60A5FA]" />
              <h3 className="font-display text-lg font-bold text-[#030926] dark:text-[#B8C5D8]">
                {editingMatch ? 'Update Match' : 'Create Match'}
              </h3>
            </div>

            {editingMatch ? (
              <form onSubmit={handleSaveEdit} className="mt-4 space-y-3">
                <input
                  type="text"
                  required
                  placeholder="Team A"
                  value={editingMatch.teamA}
                  onChange={(e) => setEditingMatch((p) => ({ ...p, teamA: e.target.value }))}
                  className="w-full rounded-xl border border-slate-700 bg-[#081748] px-3.5 py-2.5 text-sm text-[#030926] dark:border-white/15 dark:bg-[#030926] dark:text-white"
                />
                <input
                  type="text"
                  required
                  placeholder="Team B"
                  value={editingMatch.teamB}
                  onChange={(e) => setEditingMatch((p) => ({ ...p, teamB: e.target.value }))}
                  className="w-full rounded-xl border border-slate-700 bg-[#081748] px-3.5 py-2.5 text-sm text-[#030926] dark:border-white/15 dark:bg-[#030926] dark:text-white"
                />
                <input
                  type="text"
                  required
                  placeholder="Venue"
                  value={editingMatch.venue}
                  onChange={(e) => setEditingMatch((p) => ({ ...p, venue: e.target.value }))}
                  className="w-full rounded-xl border border-slate-700 bg-[#081748] px-3.5 py-2.5 text-sm text-[#030926] dark:border-white/15 dark:bg-[#030926] dark:text-white"
                />
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="number"
                    min={1}
                    max={50}
                    value={editingMatch.oversLimit || 5}
                    onChange={(e) => setEditingMatch((p) => ({ ...p, oversLimit: Number(e.target.value) }))}
                    placeholder="Overs"
                    className="w-full rounded-xl border border-slate-700 bg-[#081748] px-3.5 py-2.5 text-sm text-[#030926] dark:border-white/15 dark:bg-[#030926] dark:text-white"
                  />
                  <input
                    type="number"
                    min={2}
                    max={11}
                    value={editingMatch.playersPerSide || 6}
                    onChange={(e) => setEditingMatch((p) => ({ ...p, playersPerSide: Number(e.target.value) }))}
                    placeholder="Players"
                    className="w-full rounded-xl border border-slate-700 bg-[#081748] px-3.5 py-2.5 text-sm text-[#030926] dark:border-white/15 dark:bg-[#030926] dark:text-white"
                  />
                </div>
                <select
                  value={editingMatch.status}
                  onChange={(e) => setEditingMatch((p) => ({ ...p, status: e.target.value }))}
                  className="w-full rounded-xl border border-slate-700 bg-[#081748] px-3.5 py-2.5 text-sm text-[#030926] dark:border-white/15 dark:bg-[#030926] dark:text-white"
                >
                  <option value="UPCOMING">UPCOMING</option>
                  <option value="LIVE">LIVE</option>
                  <option value="COMPLETED">COMPLETED</option>
                  <option value="ABANDONED">ABANDONED</option>
                </select>
                <div className="flex gap-2">
                  <button
                    type="submit"
                    disabled={savingEdit}
                    className="arena-btn-primary flex-1 rounded-xl px-4 py-2.5 text-sm font-bold"
                  >
                    {savingEdit ? 'Saving...' : 'Save Changes'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingMatch(null)}
                    className="rounded-xl border border-slate-700 px-4 py-2.5 text-sm font-bold dark:border-white/15"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleCreateMatch} className="mt-4 space-y-3">
                <input
                  type="text"
                  required
                  placeholder="Team A (e.g. India)"
                  value={matchForm.teamA}
                  onChange={(e) => setMatchForm((p) => ({ ...p, teamA: e.target.value }))}
                  className="w-full rounded-xl border border-slate-700 bg-[#081748] px-3.5 py-2.5 text-sm text-[#030926] dark:border-white/15 dark:bg-[#030926] dark:text-white"
                />
                <input
                  type="text"
                  required
                  placeholder="Team B (e.g. England)"
                  value={matchForm.teamB}
                  onChange={(e) => setMatchForm((p) => ({ ...p, teamB: e.target.value }))}
                  className="w-full rounded-xl border border-slate-700 bg-[#081748] px-3.5 py-2.5 text-sm text-[#030926] dark:border-white/15 dark:bg-[#030926] dark:text-white"
                />
                <input
                  type="text"
                  required
                  placeholder="Venue (e.g. Eden Gardens)"
                  value={matchForm.venue}
                  onChange={(e) => setMatchForm((p) => ({ ...p, venue: e.target.value }))}
                  className="w-full rounded-xl border border-slate-700 bg-[#081748] px-3.5 py-2.5 text-sm text-[#030926] dark:border-white/15 dark:bg-[#030926] dark:text-white"
                />
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="number"
                    min={1}
                    max={50}
                    value={matchForm.oversLimit}
                    onChange={(e) => setMatchForm((p) => ({ ...p, oversLimit: Number(e.target.value) }))}
                    placeholder="Overs"
                    className="w-full rounded-xl border border-slate-700 bg-[#081748] px-3.5 py-2.5 text-sm text-[#030926] dark:border-white/15 dark:bg-[#030926] dark:text-white"
                  />
                  <input
                    type="number"
                    min={2}
                    max={11}
                    value={matchForm.playersPerSide}
                    onChange={(e) => setMatchForm((p) => ({ ...p, playersPerSide: Number(e.target.value) }))}
                    placeholder="Players"
                    className="w-full rounded-xl border border-slate-700 bg-[#081748] px-3.5 py-2.5 text-sm text-[#030926] dark:border-white/15 dark:bg-[#030926] dark:text-white"
                  />
                </div>
                <select
                  value={matchForm.status}
                  onChange={(e) => setMatchForm((p) => ({ ...p, status: e.target.value }))}
                  className="w-full rounded-xl border border-slate-700 bg-[#081748] px-3.5 py-2.5 text-sm text-[#030926] dark:border-white/15 dark:bg-[#030926] dark:text-white"
                >
                  <option value="UPCOMING">UPCOMING</option>
                  <option value="LIVE">LIVE</option>
                  <option value="COMPLETED">COMPLETED</option>
                </select>
                <button
                  type="submit"
                  disabled={creating}
                  className="arena-btn-primary w-full rounded-xl px-4 py-2.5 text-sm font-bold"
                >
                  {creating ? 'Creating...' : 'Add Match to PostgreSQL'}
                </button>
              </form>
            )}
          </div>

          <div className="arena-card rounded-2xl p-6 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Trophy className="h-5 w-5 text-[#60A5FA]" />
                <h3 className="font-display text-lg font-bold text-[#030926] dark:text-[#B8C5D8]">
                  Match Management
                </h3>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {['ALL', 'LIVE', 'UPCOMING', 'COMPLETED'].map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setMatchFilter(st)}
                    className={`rounded-lg px-2.5 py-1 text-[11px] font-bold uppercase ${
                      matchFilter === st
                        ? 'arena-btn-primary'
                        : 'border border-slate-700/70 dark:border-white/15'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            <div className="relative mt-3">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#60A5FA]" />
              <input
                type="text"
                value={matchSearch}
                onChange={(e) => setMatchSearch(e.target.value)}
                placeholder="Search matches..."
                className="w-full rounded-xl border border-slate-700 bg-[#081748] py-2 pl-9 pr-3 text-xs text-[#030926] dark:border-white/15 dark:bg-[#030926] dark:text-white"
              />
            </div>

            <div className="mt-4 space-y-3">
              {filteredMatches.length === 0 ? (
                <p className="text-sm text-slate-200/70 dark:text-[#B8C5D8]/70">No matches found.</p>
              ) : (
                filteredMatches.map((m) => (
                  <div
                    key={m.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-700/60 p-3.5 dark:border-white/10"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold">
                        {m.teamA} vs {m.teamB}
                      </p>
                      <p className="text-xs text-slate-200/70 dark:text-[#B8C5D8]/70">
                        {m.venue} • {m.oversLimit} ov • Balls: {m._count?.balls ?? 0} • Preds: {m._count?.predictions ?? 0}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        value={m.status}
                        onChange={(e) => handleStatusChange(m.id, e.target.value)}
                        aria-label={`Status for ${m.teamA} vs ${m.teamB}`}
                        className="rounded-lg border border-slate-700 bg-[#081748] px-2.5 py-1.5 text-xs font-bold text-[#030926] dark:border-white/15 dark:bg-[#030926] dark:text-white"
                      >
                        <option value="UPCOMING">UPCOMING</option>
                        <option value="LIVE">LIVE</option>
                        <option value="COMPLETED">COMPLETED</option>
                        <option value="ABANDONED">ABANDONED</option>
                      </select>
                      <button
                        type="button"
                        onClick={() => handleViewStats(m)}
                        title="View Match Statistics"
                        className="rounded-lg border border-[#60A5FA]/40 bg-[#60A5FA]/15 p-1.5 text-teal-700 dark:text-[#60A5FA]"
                      >
                        <BarChart3 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingMatch(m)}
                        title="Edit Match"
                        className="rounded-lg border border-[#60A5FA]/40 bg-[#60A5FA]/15 p-1.5 text-cyan-600 dark:text-[#60A5FA]"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteMatch(m.id)}
                        title="Delete Match"
                        className="rounded-lg border border-[#60A5FA]/40 bg-[#60A5FA]/15 p-1.5 text-[#60A5FA]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Registered Users Management */}
        <div className="arena-card rounded-2xl p-6">
          <div className="flex items-center gap-2">
            <Users className="h-5 w-5 text-[#60A5FA]" />
            <h3 className="font-display text-lg font-bold text-[#030926] dark:text-[#B8C5D8]">
              Registered Users
            </h3>
          </div>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-700/60 text-xs uppercase text-slate-200/70 dark:border-white/10 dark:text-[#B8C5D8]/70">
                  <th className="py-2 pr-4">Name</th>
                  <th className="py-2 pr-4">Email</th>
                  <th className="py-2 pr-4">Provider</th>
                  <th className="py-2 pr-4">Role</th>
                  <th className="py-2 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {(data?.users || []).map((u) => (
                  <tr key={u.id} className="border-b border-slate-700/30 dark:border-white/5">
                    <td className="py-2.5 pr-4 font-semibold">{u.name}</td>
                    <td className="py-2.5 pr-4 text-slate-200/80 dark:text-[#B8C5D8]">{u.email}</td>
                    <td className="py-2.5 pr-4 text-xs">{u.authProvider}</td>
                    <td className="py-2.5 pr-4">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                          u.role === 'ADMIN'
                            ? 'bg-[#60A5FA]/20 text-[#60A5FA]'
                            : 'bg-[#60A5FA]/20 text-teal-700 dark:text-[#60A5FA]'
                        }`}
                      >
                        {u.role}
                      </span>
                    </td>
                    <td className="py-2.5 text-right">
                      {u.id !== user?.id && (
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleRoleToggle(u)}
                            className="rounded-lg border border-[#60A5FA]/40 px-2.5 py-1 text-xs font-bold text-[#60A5FA] dark:text-[#B8C5D8]"
                          >
                            Make {u.role === 'ADMIN' ? 'FAN' : 'ADMIN'}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteUser(u)}
                            title="Delete User"
                            className="rounded-lg border border-[#60A5FA]/40 p-1 text-[#60A5FA]"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Match Statistics Modal */}
      {statsModal.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="arena-card w-full max-w-lg rounded-3xl p-6">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-[#030926] dark:text-white">
                {statsModal.match?.teamA} vs {statsModal.match?.teamB} • Statistics
              </h3>
              <button
                type="button"
                onClick={() => setStatsModal({ open: false, loading: false, scorecard: null, match: null })}
                className="rounded-lg p-1 text-slate-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {statsModal.loading ? (
              <p className="mt-4 text-sm text-slate-200/70">Loading match statistics...</p>
            ) : statsModal.scorecard ? (
              <div className="mt-4 space-y-3 text-sm">
                {(statsModal.scorecard.innings || []).map((inn) => (
                  <div
                    key={inn.inningsNumber}
                    className="rounded-xl border border-slate-700/60 p-3 dark:border-white/10"
                  >
                    <p className="font-bold text-[#60A5FA]">
                      Innings {inn.inningsNumber}: {inn.battingTeam} — {inn.runs}/{inn.wickets} ({inn.overs} ov, RR {inn.runRate})
                    </p>
                    <p className="mt-1 text-xs text-slate-200/80 dark:text-[#B8C5D8]">
                      Top Batter:{' '}
                      {inn.battingTable?.[0]
                        ? `${inn.battingTable[0].name} (${inn.battingTable[0].runs} runs)`
                        : 'N/A'}
                    </p>
                  </div>
                ))}
                {statsModal.scorecard.playerOfTheMatch && (
                  <p className="text-xs font-bold text-[#60A5FA]">
                    Player of the Match: {statsModal.scorecard.playerOfTheMatch.name}
                  </p>
                )}
                {statsModal.scorecard.match?.resultText && (
                  <p className="text-xs font-bold text-[#60A5FA]">
                    Result: {statsModal.scorecard.match.resultText}
                  </p>
                )}
              </div>
            ) : null}
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
