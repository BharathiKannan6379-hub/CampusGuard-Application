import React, { useEffect, useState } from 'react';
import { Megaphone, Plus, Pencil, Trash2, AlertTriangle, CheckCircle2, AlertCircle } from 'lucide-react';
import api from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';

export default function AnnouncementManagementPage() {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ title: '', content: '', priority: 'NORMAL' });
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  const loadAnnouncements = async () => {
    setLoading(true);
    try {
      const res = await api.get('/announcements');
      setAnnouncements(res.data);
    } catch {
      setAnnouncements([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAnnouncements();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFeedback({ type: '', text: '' });
    try {
      if (editingId) {
        await api.put(`/admin/announcements/${editingId}`, form);
        setFeedback({ type: 'success', text: 'Announcement updated.' });
      } else {
        await api.post('/admin/announcements', form);
        setFeedback({ type: 'success', text: 'Announcement published and users notified.' });
      }
      setEditingId(null);
      setForm({ title: '', content: '', priority: 'NORMAL' });
      loadAnnouncements();
    } catch (err) {
      setFeedback({ type: 'error', text: err.response?.data?.message || 'Failed to save announcement.' });
    }
  };

  const startEdit = (a) => {
    setEditingId(a.id);
    setForm({ title: a.title, content: a.content, priority: a.priority });
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this announcement?')) return;
    await api.delete(`/admin/announcements/${id}`);
    loadAnnouncements();
  };

  return (
    <div className="grid lg:grid-cols-3 gap-6">
      {/* Publish / Edit Form */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm h-fit">
        <h2 className="font-display font-bold text-[#142B4A] flex items-center gap-2 mb-4">
          <Plus className="h-5 w-5 text-[#0D9488]" />
          {editingId ? 'Edit Announcement' : 'Publish Announcement'}
        </h2>

        {feedback.text && (
          <div
            className={`mb-4 p-3 rounded-lg border flex items-center gap-2 text-xs ${
              feedback.type === 'success'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : 'bg-red-50 border-red-200 text-red-700'
            }`}
          >
            {feedback.type === 'success' ? <CheckCircle2 className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />}
            <span>{feedback.text}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Title</label>
            <input
              type="text"
              required
              minLength={3}
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="Safety advisory title"
              className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Priority</label>
            <select
              value={form.priority}
              onChange={(e) => setForm({ ...form, priority: e.target.value })}
              className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm bg-white"
            >
              <option value="NORMAL">Normal</option>
              <option value="URGENT">Urgent Alert</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Content</label>
            <textarea
              required
              minLength={10}
              rows={5}
              value={form.content}
              onChange={(e) => setForm({ ...form, content: e.target.value })}
              placeholder="Announcement details..."
              className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm"
            />
          </div>

          <div className="flex gap-2">
            {editingId && (
              <button
                type="button"
                onClick={() => {
                  setEditingId(null);
                  setForm({ title: '', content: '', priority: 'NORMAL' });
                }}
                className="px-4 py-2 rounded-lg border border-slate-300 text-sm font-medium"
              >
                Cancel
              </button>
            )}
            <button
              type="submit"
              className="flex-1 py-2.5 px-4 rounded-lg bg-[#0D9488] hover:bg-[#0F766E] text-white text-sm font-semibold cursor-pointer"
            >
              {editingId ? 'Update Announcement' : 'Publish Announcement'}
            </button>
          </div>
        </form>
      </div>

      {/* Published List */}
      <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center gap-2">
          <Megaphone className="h-5 w-5 text-[#142B4A]" />
          <h3 className="font-display font-bold text-[#142B4A]">Published Announcements</h3>
        </div>

        {loading ? (
          <LoadingSpinner label="Loading announcements..." />
        ) : announcements.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">No announcements published yet.</div>
        ) : (
          <div className="divide-y divide-slate-100">
            {announcements.map((a) => (
              <div key={a.id} className="p-5 flex items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    {a.priority === 'URGENT' && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-red-100 text-red-700">
                        <AlertTriangle className="h-3 w-3" /> URGENT
                      </span>
                    )}
                    <h4 className="font-display font-semibold text-[#142B4A]">{a.title}</h4>
                  </div>
                  <p className="text-sm text-slate-600 mt-1 whitespace-pre-line">{a.content}</p>
                  <p className="text-xs text-slate-400 mt-2">
                    Posted by {a.createdByName} on {new Date(a.createdAt).toLocaleString()}
                  </p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    onClick={() => startEdit(a)}
                    className="p-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
                    title="Edit"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(a.id)}
                    className="p-2 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 cursor-pointer"
                    title="Delete"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
