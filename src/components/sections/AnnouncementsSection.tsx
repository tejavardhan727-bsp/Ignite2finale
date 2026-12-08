import React, { useMemo, useState } from 'react';
import { Bell, Pin, Plus, Search } from 'lucide-react';
import type { AnnouncementItem } from '../../types/portal';

interface AnnouncementsSectionProps {
  announcements: AnnouncementItem[];
  onAddAnnouncement: (item: Omit<AnnouncementItem, 'id' | 'timestamp'>) => void;
}

type AnnouncementFilter = 'All' | AnnouncementItem['category'];

const CATEGORY_TABS: AnnouncementFilter[] = [
  'All',
  'Instructions',
  'Pitching',
  'Schedule',
  'Reminder',
];

export const AnnouncementsSection: React.FC<AnnouncementsSectionProps> = ({
  announcements,
  onAddAnnouncement,
}) => {
  const [filter, setFilter] = useState<AnnouncementFilter>('All');
  const [query, setQuery] = useState('');
  const [showComposer, setShowComposer] = useState(false);

  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState<AnnouncementItem['category']>('Schedule');
  const [newBody, setNewBody] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return announcements.filter((item) => {
      const catOk = filter === 'All' || item.category === filter;
      const queryOk =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.body.toLowerCase().includes(q) ||
        item.author.toLowerCase().includes(q);
      return catOk && queryOk;
    });
  }, [announcements, filter, query]);

  const pinnedItem = filtered.find((a) => a.priority === 'Pinned') ?? filtered[0];
  const restItems = pinnedItem ? filtered.filter((a) => a.id !== pinnedItem.id) : [];

  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newBody.trim()) return;
    onAddAnnouncement({
      title: newTitle.trim(),
      category: newCategory,
      priority: 'Update',
      author: 'IGNITE 2.0 Organizing Desk',
      body: newBody.trim(),
    });
    setNewTitle('');
    setNewBody('');
    setShowComposer(false);
  };

  return (
    <div className="space-y-8">
      {/* Filter & Search Bar */}
      <div className="flex flex-col justify-between gap-4 border-b border-white/[0.08] pb-6 lg:flex-row lg:items-center">
        <div
          role="tablist"
          aria-label="Filter announcements"
          className="flex flex-wrap items-center gap-1 rounded-lg border border-white/[0.08] bg-[#0B100E] p-1"
        >
          {CATEGORY_TABS.map((cat) => {
            const active = filter === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(cat)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-emerald-500 text-[#04120C]'
                    : 'text-[#96A59D] hover:text-[#EEF5F1]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 sm:w-64 sm:flex-none">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#73847B]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search announcements..."
              className="w-full rounded-lg border border-white/[0.1] bg-[#0B110E] py-2 pl-9 pr-3 text-xs text-[#F2F7F4] placeholder-[#6B7B73] focus:border-emerald-400/50 focus:outline-none"
            />
          </div>

          <button
            type="button"
            onClick={() => setShowComposer((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.12] px-3.5 py-2 text-xs font-medium text-[#E5EFE9] transition-colors hover:border-emerald-400/40 hover:text-emerald-200 whitespace-nowrap shrink-0"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            {showComposer ? 'Cancel' : 'Post Update'}
          </button>
        </div>
      </div>

      {/* Organizer Quick-Post Composer */}
      {showComposer && (
        <form
          onSubmit={handlePublish}
          className="space-y-4 rounded-xl border border-emerald-400/30 bg-[#0B1410] p-5"
        >
          <div className="flex items-center justify-between">
            <h4 className="font-display text-base font-semibold text-[#F4F8F6]">
              Publish Official Dispatch (Local Preview)
            </h4>
            <select
              aria-label="Announcement category"
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value as AnnouncementItem['category'])}
              className="rounded-lg border border-white/[0.1] bg-[#070B09] px-3 py-1.5 text-xs text-[#E5EFE9] focus:border-emerald-400/50 focus:outline-none"
            >
              <option value="Schedule">Schedule</option>
              <option value="Pitching">Pitching</option>
              <option value="Instructions">Instructions</option>
              <option value="Reminder">Reminder</option>
            </select>
          </div>

          <input
            type="text"
            required
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="Announcement headline..."
            className="w-full rounded-lg border border-white/[0.1] bg-[#070B09] px-3.5 py-2.5 text-sm text-[#F4F8F6] placeholder-[#6B7B73] focus:border-emerald-400/50 focus:outline-none"
          />

          <textarea
            required
            rows={3}
            value={newBody}
            onChange={(e) => setNewBody(e.target.value)}
            placeholder="Write schedule update, stage call, or finalist directive..."
            className="w-full rounded-lg border border-white/[0.1] bg-[#070B09] px-3.5 py-2.5 text-sm text-[#F4F8F6] placeholder-[#6B7B73] focus:border-emerald-400/50 focus:outline-none"
          />

          <div className="flex justify-end">
            <button
              type="submit"
              className="rounded-lg bg-emerald-500 px-4 py-2 text-xs font-semibold text-[#04120C] transition-colors hover:bg-emerald-400"
            >
              Publish to Portal Feed
            </button>
          </div>
        </form>
      )}

      {/* Empty Search / Filter State */}
      {filtered.length === 0 ? (
        <div className="rounded-xl border border-white/[0.08] bg-[#0B100E] px-6 py-14 text-center">
          <Bell className="mx-auto h-7 w-7 text-[#6E7F76]" aria-hidden="true" />
          <p className="mt-3 font-display text-lg font-semibold text-[#F2F7F4]">
            No Announcements Found
          </p>
          <p className="mt-1 text-sm text-[#8B9B92]">
            Clear your search query or switch back to all categories to view official dispatches.
          </p>
          <button
            type="button"
            onClick={() => {
              setFilter('All');
              setQuery('');
            }}
            className="mt-4 text-xs font-medium text-emerald-300 underline underline-offset-4 hover:text-emerald-200"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Latest / Pinned Priority Highlight at Top */}
          {pinnedItem && (
            <article className="rounded-xl border border-emerald-400/40 bg-gradient-to-br from-[#0D1E17] via-[#0A130F] to-[#080C0A] p-6 sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2 text-emerald-300">
                  <Pin className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="font-medium">Latest Highlighted Dispatch</span>
                  <span aria-hidden="true" className="text-white/25">
                    ·
                  </span>
                  <span>{pinnedItem.category}</span>
                </div>
                <span className="font-mono text-xs text-[#9CB0A5]">{pinnedItem.timestamp}</span>
              </div>

              <h3 className="mt-3 font-display text-xl font-semibold text-[#F6FAF8] sm:text-2xl">
                {pinnedItem.title}
              </h3>

              <p className="mt-2.5 max-w-3xl text-sm leading-relaxed text-[#C4D3CB]">
                {pinnedItem.body}
              </p>

              {pinnedItem.actionNote && (
                <div className="mt-4 border-t border-white/[0.09] pt-3.5 text-xs text-emerald-200/90">
                  Action Required: {pinnedItem.actionNote}
                </div>
              )}

              <div className="mt-3 text-xs text-[#7E9287]">Issued by {pinnedItem.author}</div>
            </article>
          )}

          {/* Chronological Dispatch Feed */}
          {restItems.length > 0 && (
            <div className="divide-y divide-white/[0.08] rounded-xl border border-white/[0.08] bg-[#0B110E]">
              {restItems.map((item) => (
                <article key={item.id} className="p-5 sm:p-6">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2 text-[#8C9E94]">
                      <span className="font-medium text-emerald-300/90">{item.category}</span>
                      <span aria-hidden="true" className="text-white/20">
                        ·
                      </span>
                      <span>{item.author}</span>
                    </div>
                    <span className="font-mono text-xs text-[#7D8E85]">{item.timestamp}</span>
                  </div>

                  <h4 className="mt-2 font-display text-lg font-semibold text-[#F2F7F4]">
                    {item.title}
                  </h4>

                  <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[#A8B7AF]">
                    {item.body}
                  </p>

                  {item.actionNote && (
                    <p className="mt-3 text-xs font-medium text-emerald-300/85">
                      Note: {item.actionNote}
                    </p>
                  )}
                </article>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
