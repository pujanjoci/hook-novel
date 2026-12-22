'use client';

import React, { useState, useMemo } from 'react';
import { useProject } from '@/lib/context/ProjectContext';
import { Note } from '@/types/novel';
import {
  StickyNote,
  Plus,
  Trash2,
  Pin,
  Search,
  Folder,
  Tag,
  Users,
  Milestone,
  FileText,
  X,
} from 'lucide-react';

export default function NotesPage() {
  const { data, createNote, updateNote, deleteNote } = useProject();
  const { notes, characters, arcs, chapters } = data;

  const [selectedNoteId, setSelectedNoteId] = useState<string | null>(notes[0]?.id || null);
  const [folderFilter, setFolderFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showNewModal, setShowNewModal] = useState(false);

  // New Note form
  const [newTitle, setNewTitle] = useState('');
  const [newFolder, setNewFolder] = useState('General');
  const [newContent, setNewContent] = useState('');

  // Tag addition state
  const [newTag, setNewTag] = useState('');

  const folders = useMemo(() => {
    const set = new Set<string>();
    notes.forEach((n) => {
      if (n.folder) set.add(n.folder);
    });
    return Array.from(set);
  }, [notes]);

  const filteredNotes = useMemo(() => {
    return notes
      .filter((n) => {
        const matchesFolder = folderFilter === 'all' || n.folder === folderFilter;
        const matchesSearch =
          n.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          n.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
          n.tags?.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()));
        return matchesFolder && matchesSearch;
      })
      .sort((a, b) => (b.isPinned ? 1 : 0) - (a.isPinned ? 1 : 0));
  }, [notes, folderFilter, searchQuery]);

  const selectedNote = notes.find((n) => n.id === selectedNoteId);

  const handleUpdate = (noteId: string, field: string, val: any) => {
    updateNote(noteId, { [field]: val });
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const created = createNote({
      title: newTitle.trim(),
      folder: newFolder.trim() || 'General',
      content: newContent.trim(),
      tags: [],
      isPinned: false,
      linkedCharacterIds: [],
      linkedArcIds: [],
      linkedChapterIds: [],
      linkedFactionIds: [],
      linkedMysteryIds: [],
      linkedLocationIds: [],
    });
    setSelectedNoteId(created.id);
    setShowNewModal(false);
    setNewTitle('');
    setNewContent('');
  };

  const addTag = (tagText: string) => {
    if (!selectedNote || !tagText.trim()) return;
    const current = selectedNote.tags || [];
    if (!current.includes(tagText.trim())) {
      handleUpdate(selectedNote.id, 'tags', [...current, tagText.trim()]);
    }
  };

  const removeTag = (tagToRemove: string) => {
    if (!selectedNote) return;
    const current = selectedNote.tags || [];
    handleUpdate(
      selectedNote.id,
      'tags',
      current.filter((t) => t !== tagToRemove)
    );
  };

  return (
    <div className="p-3.5 sm:p-6 max-w-7xl mx-auto space-y-4 sm:space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 pb-4 border-b border-[#202531]">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-100 flex items-center gap-2 sm:gap-2.5">
            <StickyNote className="w-5 sm:w-6 h-5 sm:h-6 text-amber-400" />
            Writer Notes & Research Scratchpad
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Capture spontaneous scene ideas, dialogue drafts, continuity reminders, and tagged research notes.
          </p>
        </div>

        <button
          onClick={() => setShowNewModal(true)}
          className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-semibold shadow-md transition-colors"
        >
          <Plus className="w-4 h-4" />
          New Note
        </button>
      </div>

      {/* Search and Folder filter bar */}
      <div className="bg-[#13161c] border border-[#222733] rounded-2xl p-4 flex flex-col md:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search notes by title, content, or tags..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-[#181c25] border border-[#2a3142] rounded-xl text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-blue-500"
          />
        </div>

        <select
          value={folderFilter}
          onChange={(e) => setFolderFilter(e.target.value)}
          className="px-3 py-2 bg-[#181c25] border border-[#2a3142] rounded-xl text-xs text-slate-300 focus:outline-none w-full md:w-auto"
        >
          <option value="all">All Folders</option>
          {folders.map((f) => (
            <option key={f} value={f}>
              {f}
            </option>
          ))}
        </select>
      </div>

      {/* Grid: Notes List on Left, Editor on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Notes list cards */}
        <div className="space-y-2 lg:col-span-1">
          {filteredNotes.length === 0 ? (
            <div className="bg-[#13161c] border border-[#222733] rounded-2xl p-8 text-center text-slate-500 space-y-2">
              <StickyNote className="w-6 h-6 text-amber-400 mx-auto opacity-60" />
              <p className="text-xs">No notes found.</p>
              <button
                onClick={() => setShowNewModal(true)}
                className="px-3 py-1 bg-amber-600/20 text-amber-400 border border-amber-500/30 rounded-lg text-xs hover:bg-amber-600/30 transition-colors"
              >
                + Create Note
              </button>
            </div>
          ) : (
            filteredNotes.map((note) => {
              const isSelected = note.id === selectedNote?.id;

              return (
                <div
                  key={note.id}
                  onClick={() => setSelectedNoteId(note.id)}
                  className={`p-3.5 rounded-xl border cursor-pointer transition-colors ${
                    isSelected
                      ? 'bg-[#1e2333] border-blue-500/50 text-white'
                      : 'bg-[#13161c] border-[#222733] text-slate-300 hover:bg-[#181d26]'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-semibold text-xs truncate flex items-center gap-1.5">
                      {note.isPinned && <Pin className="w-3 h-3 text-amber-400 shrink-0" />}
                      <span className="truncate">{note.title}</span>
                    </span>
                    <span className="text-[10px] px-1.5 py-0.2 rounded bg-[#181e2b] text-slate-400 font-mono">
                      {note.folder}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 line-clamp-2 leading-relaxed">
                    {note.content}
                  </p>
                </div>
              );
            })
          )}
        </div>

        {/* Selected Note Editor */}
        {selectedNote ? (
          <div className="lg:col-span-2 bg-[#13161c] border border-[#222733] rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 flex-1 mr-3">
                <button
                  onClick={() => handleUpdate(selectedNote.id, 'isPinned', !selectedNote.isPinned)}
                  className={`p-1.5 rounded-lg border transition-colors ${
                    selectedNote.isPinned
                      ? 'bg-amber-500/20 text-amber-400 border-amber-500/30'
                      : 'text-slate-500 hover:text-slate-300 border-[#2a3142]'
                  }`}
                  title={selectedNote.isPinned ? 'Unpin note' : 'Pin note'}
                >
                  <Pin className="w-4 h-4" />
                </button>
                <input
                  type="text"
                  value={selectedNote.title}
                  onChange={(e) => handleUpdate(selectedNote.id, 'title', e.target.value)}
                  className="w-full px-3 py-1.5 bg-[#181c25] border border-[#2a3142] rounded-lg text-sm font-bold text-slate-100 focus:outline-none focus:border-blue-500"
                />
              </div>

              <button
                onClick={() => {
                  if (confirm(`Delete note "${selectedNote.title}"?`)) {
                    deleteNote(selectedNote.id);
                    setSelectedNoteId(null);
                  }
                }}
                className="p-1.5 text-slate-500 hover:text-rose-400 rounded-lg hover:bg-rose-500/10 text-xs transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5 text-xs text-slate-400">
                <Folder className="w-3.5 h-3.5" />
                <input
                  type="text"
                  value={selectedNote.folder}
                  onChange={(e) => handleUpdate(selectedNote.id, 'folder', e.target.value)}
                  className="px-2 py-1 bg-[#181c25] border border-[#2a3142] rounded-lg text-xs text-slate-200 focus:outline-none"
                />
              </div>
            </div>

            {/* Content canvas */}
            <div>
              <textarea
                rows={10}
                value={selectedNote.content}
                onChange={(e) => handleUpdate(selectedNote.id, 'content', e.target.value)}
                placeholder="Write your note, scene idea, or research here..."
                className="w-full px-4 py-3 bg-[#181c25] border border-[#2a3142] rounded-xl text-xs text-slate-200 focus:outline-none focus:border-blue-500 leading-relaxed font-sans"
              />
            </div>

            {/* Tags manager */}
            <div className="pt-2 border-t border-[#1e2330] space-y-2">
              <span className="text-xs font-semibold text-slate-400 flex items-center gap-1.5">
                <Tag className="w-3.5 h-3.5" />
                Tags
              </span>
              <div className="flex flex-wrap gap-1.5">
                {selectedNote.tags?.map((t) => (
                  <span
                    key={t}
                    className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-xs bg-[#1f2637] text-slate-300 border border-[#2d374d]"
                  >
                    #{t}
                    <button
                      onClick={() => removeTag(t)}
                      className="text-slate-400 hover:text-slate-200 p-0.5"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Add tag..."
                  value={newTag}
                  onChange={(e) => setNewTag(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), (addTag(newTag), setNewTag('')))}
                  className="flex-1 px-3 py-1.5 bg-[#181c25] border border-[#2a3142] rounded-lg text-xs text-slate-200 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => {
                    addTag(newTag);
                    setNewTag('');
                  }}
                  className="px-3 py-1.5 bg-[#1e2535] text-slate-200 text-xs rounded-lg"
                >
                  Add Tag
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-[#13161c] border border-[#222733] rounded-2xl p-12 text-center text-slate-500">
            Select a note to inspect and edit.
          </div>
        )}
      </div>

      {/* New Note Modal */}
      {showNewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-md bg-[#12151b] border border-[#262c3b] rounded-xl shadow-2xl p-5">
            <h3 className="text-sm font-semibold text-slate-100 mb-3">Create Note</h3>
            <form onSubmit={handleCreate} className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Title *</label>
                <input
                  type="text"
                  required
                  autoFocus
                  placeholder="e.g. Dialogue cadence check"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full px-3 py-2 bg-[#181c25] border border-[#2a3142] rounded-lg text-xs text-slate-100 focus:outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Folder</label>
                <input
                  type="text"
                  placeholder="e.g. Worldbuilding Rules"
                  value={newFolder}
                  onChange={(e) => setNewFolder(e.target.value)}
                  className="w-full px-3 py-2 bg-[#181c25] border border-[#2a3142] rounded-lg text-xs text-slate-100 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Content</label>
                <textarea
                  rows={4}
                  placeholder="Write your note..."
                  value={newContent}
                  onChange={(e) => setNewContent(e.target.value)}
                  className="w-full px-3 py-2 bg-[#181c25] border border-[#2a3142] rounded-lg text-xs text-slate-200 focus:outline-none"
                />
              </div>
              <div className="mt-4 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowNewModal(false)}
                  className="px-3 py-1.5 text-xs text-slate-400 hover:text-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-medium"
                >
                  Save Note
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
