import React, { useEffect, useState } from 'react';
import {
  Search,
  UserPlus,
  Trash2,
  Power,
  AlertCircle,
  CheckCircle2,
  X,
} from 'lucide-react';
import api from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';

export default function UserManagementPage() {
  const [users, setUsers] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [roleFilter, setRoleFilter] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  const [newUser, setNewUser] = useState({
    fullName: '',
    email: '',
    password: '',
    role: 'STAFF',
    course: '',
    departmentId: '',
  });

  const loadUsers = async () => {
    setLoading(true);
    try {
      const params = {};
      if (roleFilter) params.role = roleFilter;
      if (search.trim()) params.search = search.trim();
      const [usersRes, deptRes] = await Promise.all([
        api.get('/admin/users', { params }),
        api.get('/departments'),
      ]);
      setUsers(usersRes.data);
      setDepartments(deptRes.data);
    } catch {
      setUsers([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, [roleFilter]);

  const handleSearch = (e) => {
    e.preventDefault();
    loadUsers();
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    setFeedback({ type: '', text: '' });
    try {
      await api.post('/admin/users', {
        ...newUser,
        departmentId: newUser.departmentId ? Number(newUser.departmentId) : null,
      });
      setShowModal(false);
      setNewUser({ fullName: '', email: '', password: '', role: 'STAFF', course: '', departmentId: '' });
      setFeedback({ type: 'success', text: 'User created successfully.' });
      loadUsers();
    } catch (err) {
      setFeedback({ type: 'error', text: err.response?.data?.message || 'Failed to create user.' });
    }
  };

  const handleToggleEnabled = async (id) => {
    setFeedback({ type: '', text: '' });
    try {
      await api.patch(`/admin/users/${id}/toggle-status`);
      loadUsers();
    } catch (err) {
      setFeedback({ type: 'error', text: err.response?.data?.message || 'Unable to update status.' });
    }
  };

  const handleRoleChange = async (id, role, departmentId) => {
    setFeedback({ type: '', text: '' });
    try {
      await api.patch(`/admin/users/${id}/role`, { role, departmentId });
      setFeedback({ type: 'success', text: 'User role updated.' });
      loadUsers();
    } catch (err) {
      setFeedback({ type: 'error', text: err.response?.data?.message || 'Unable to update role.' });
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this user account?')) return;
    setFeedback({ type: '', text: '' });
    try {
      await api.delete(`/admin/users/${id}`);
      setFeedback({ type: 'success', text: 'User deleted.' });
      loadUsers();
    } catch (err) {
      setFeedback({ type: 'error', text: err.response?.data?.message || 'Cannot delete user.' });
    }
  };

  return (
    <div className="space-y-5">
      {feedback.text && (
        <div
          className={`p-4 rounded-xl border flex items-center gap-2.5 text-sm ${
            feedback.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-red-50 border-red-200 text-red-700'
          }`}
        >
          {feedback.type === 'success' ? <CheckCircle2 className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Controls */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm flex flex-col lg:flex-row gap-3 lg:items-center lg:justify-between">
        <form onSubmit={handleSearch} className="flex flex-1 gap-2">
          <div className="relative flex-1 max-w-md">
            <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search users by name or email..."
              className="w-full pl-10 pr-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-[#142B4A] text-white text-sm font-medium cursor-pointer"
          >
            Search
          </button>
        </form>

        <div className="flex flex-wrap gap-2">
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
          >
            <option value="">All Roles</option>
            <option value="STUDENT">Student</option>
            <option value="STAFF">Staff</option>
            <option value="ADMIN">Admin</option>
          </select>

          <button
            onClick={() => setShowModal(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0D9488] hover:bg-[#0F766E] text-white text-sm font-semibold cursor-pointer"
          >
            <UserPlus className="h-4 w-4" /> Add User
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        {loading ? (
          <LoadingSpinner label="Loading users..." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600 uppercase">
                  <th className="py-3 px-4">Name</th>
                  <th className="py-3 px-4">Email</th>
                  <th className="py-3 px-4">Role</th>
                  <th className="py-3 px-4">Course / Dept</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50/70">
                    <td className="py-3.5 px-4 font-medium text-slate-800">{u.fullName}</td>
                    <td className="py-3.5 px-4 text-slate-600">{u.email}</td>
                    <td className="py-3.5 px-4">
                      <select
                        value={u.role}
                        onChange={(e) => handleRoleChange(u.id, e.target.value, u.departmentId)}
                        className="px-2.5 py-1 rounded-md border border-slate-300 text-xs font-semibold bg-white"
                      >
                        <option value="STUDENT">STUDENT</option>
                        <option value="STAFF">STAFF</option>
                        <option value="ADMIN">ADMIN</option>
                      </select>
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 text-xs">
                      {u.departmentName || u.course || '—'}
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                          u.enabled ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'
                        }`}
                      >
                        {u.enabled ? 'Active' : 'Disabled'}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right space-x-2">
                      <button
                        onClick={() => handleToggleEnabled(u.id)}
                        title={u.enabled ? 'Disable Account' : 'Enable Account'}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-medium text-slate-700 cursor-pointer"
                      >
                        <Power className="h-3.5 w-3.5" />
                        {u.enabled ? 'Disable' : 'Enable'}
                      </button>
                      <button
                        onClick={() => handleDelete(u.id)}
                        title="Delete User"
                        className="inline-flex items-center p-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add User Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-slate-900/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-display font-bold text-[#142B4A]">Add New User</h3>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreateUser} className="mt-4 space-y-3.5">
              <input
                type="text"
                required
                placeholder="Full Name"
                value={newUser.fullName}
                onChange={(e) => setNewUser({ ...newUser, fullName: e.target.value })}
                className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm"
              />
              <input
                type="email"
                required
                placeholder="Email Address"
                value={newUser.email}
                onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm"
              />
              <input
                type="password"
                required
                minLength={6}
                placeholder="Password (min 6 chars)"
                value={newUser.password}
                onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm"
              />
              <select
                value={newUser.role}
                onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
                className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm bg-white"
              >
                <option value="STUDENT">Student</option>
                <option value="STAFF">Staff / Faculty</option>
                <option value="ADMIN">Administrator</option>
              </select>

              {newUser.role === 'STUDENT' && (
                <input
                  type="text"
                  placeholder="Course (e.g., B.Tech CSE)"
                  value={newUser.course}
                  onChange={(e) => setNewUser({ ...newUser, course: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm"
                />
              )}

              {newUser.role === 'STAFF' && (
                <select
                  value={newUser.departmentId}
                  onChange={(e) => setNewUser({ ...newUser, departmentId: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                >
                  <option value="">Select Department (Optional)</option>
                  {departments.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name}
                    </option>
                  ))}
                </select>
              )}

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 rounded-lg border border-slate-300 text-sm font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-[#0D9488] text-white text-sm font-semibold cursor-pointer"
                >
                  Create User
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
