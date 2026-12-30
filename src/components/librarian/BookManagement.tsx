import React, { useMemo, useState } from 'react';
import { Edit2, Plus, Search, Trash2, X } from 'lucide-react';
import { useLibrary } from '../../context/useLibrary';
import { Book } from '../../types/library';
import { getCategoryBadgeClasses } from '../../utils/libraryHelpers';

interface BookFormState {
  id: string;
  isbn: string;
  title: string;
  author: string;
  category: string;
  totalCopies: number;
  shelfLocation: string;
  publisher: string;
  year: string;
}

const EMPTY_FORM: BookFormState = {
  id: '',
  isbn: '',
  title: '',
  author: '',
  category: 'Software Engineering',
  totalCopies: 3,
  shelfLocation: 'Rack SE-05',
  publisher: '',
  year: '2024',
};

export const BookManagement: React.FC = () => {
  const { state, addBook, updateBook, deleteBook, notify } = useLibrary();
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [availabilityFilter, setAvailabilityFilter] = useState<'all' | 'available' | 'out'>('all');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<BookFormState>(EMPTY_FORM);
  const [formError, setFormError] = useState('');

  const filteredBooks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return state.books.filter((book) => {
      const matchesCategory = categoryFilter === 'All' || book.category === categoryFilter;
      const matchesAvail =
        availabilityFilter === 'all'
          ? true
          : availabilityFilter === 'available'
            ? book.availableCopies > 0
            : book.availableCopies === 0;
      const matchesQuery =
        !q ||
        book.id.toLowerCase().includes(q) ||
        book.isbn.toLowerCase().includes(q) ||
        book.title.toLowerCase().includes(q) ||
        book.author.toLowerCase().includes(q) ||
        book.shelfLocation.toLowerCase().includes(q);
      return matchesCategory && matchesAvail && matchesQuery;
    });
  }, [state.books, searchQuery, categoryFilter, availabilityFilter]);

  const openAddModal = () => {
    setEditingId(null);
    setForm({
      ...EMPTY_FORM,
      category: state.categories[0] ?? 'Software Engineering',
    });
    setFormError('');
    setModalOpen(true);
  };

  const openEditModal = (book: Book) => {
    setEditingId(book.id);
    setForm({
      id: book.id,
      isbn: book.isbn,
      title: book.title,
      author: book.author,
      category: book.category,
      totalCopies: book.totalCopies,
      shelfLocation: book.shelfLocation,
      publisher: book.publisher ?? '',
      year: book.year ? String(book.year) : '',
    });
    setFormError('');
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (editingId) {
      const res = updateBook(editingId, {
        isbn: form.isbn.trim(),
        title: form.title.trim(),
        author: form.author.trim(),
        category: form.category.trim() || 'General',
        totalCopies: Number(form.totalCopies) || 1,
        shelfLocation: form.shelfLocation.trim(),
        publisher: form.publisher.trim() || undefined,
        year: form.year ? Number(form.year) : undefined,
      });
      if (!res.ok) {
        setFormError(res.message);
        return;
      }
      setModalOpen(false);
    } else {
      const res = addBook({
        id: form.id.trim() || undefined,
        isbn: form.isbn.trim(),
        title: form.title.trim(),
        author: form.author.trim(),
        category: form.category.trim() || 'General',
        totalCopies: Number(form.totalCopies) || 1,
        availableCopies: Number(form.totalCopies) || 1,
        shelfLocation: form.shelfLocation.trim(),
        publisher: form.publisher.trim() || undefined,
        year: form.year ? Number(form.year) : undefined,
      });
      if (!res.ok) {
        setFormError(res.message);
        return;
      }
      setModalOpen(false);
    }
  };

  const handleDelete = (book: Book) => {
    const res = deleteBook(book.id);
    if (!res.ok) {
      notify('error', res.message);
    }
  };

  return (
    <div className="space-y-4">
      {/* Header & Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-blue-200/80 bg-white p-4 shadow-xs">
        <div className="flex flex-1 flex-wrap items-center gap-3">
          <div className="relative min-w-[220px] flex-1">
            <Search className="absolute top-2.5 left-3 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Book ID, ISBN, title, author, or shelf..."
              className="w-full rounded-xl border border-slate-200 py-2 pr-3 pl-9 text-sm focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 focus:outline-none"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-blue-600 focus:outline-none"
          >
            <option value="All">All Categories</option>
            {state.categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select
            value={availabilityFilter}
            onChange={(e) => setAvailabilityFilter(e.target.value as 'all' | 'available' | 'out')}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-blue-600 focus:outline-none"
          >
            <option value="all">All Stock Status</option>
            <option value="available">Available Only</option>
            <option value="out">Out of Stock</option>
          </select>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center gap-1.5 rounded-xl bg-blue-700 px-4 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-blue-800"
        >
          <Plus className="h-4 w-4" />
          Add New Book
        </button>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3 font-semibold">Book ID / ISBN</th>
                <th className="px-4 py-3 font-semibold">Title &amp; Author</th>
                <th className="px-4 py-3 font-semibold">Category</th>
                <th className="px-4 py-3 font-semibold">Shelf</th>
                <th className="px-4 py-3 font-semibold text-center">Copies (Avail / Total)</th>
                <th className="px-4 py-3 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredBooks.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-sm text-slate-500">
                    No matching books found in the catalog.
                  </td>
                </tr>
              ) : (
                filteredBooks.map((book) => (
                  <tr key={book.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3 align-top">
                      <span className="inline-block rounded bg-blue-50 px-2 py-0.5 font-mono text-xs font-semibold text-blue-800 ring-1 ring-blue-200">
                        {book.id}
                      </span>
                      <div className="mt-1 font-mono text-[11px] text-slate-500">{book.isbn}</div>
                    </td>
                    <td className="px-4 py-3 align-top">
                      <div className="font-semibold text-slate-900">{book.title}</div>
                      <div className="text-xs text-slate-500">
                        {book.author}
                        {book.year ? ` • ${book.year}` : ''}
                      </div>
                    </td>
                    <td className="px-4 py-3 align-top">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${getCategoryBadgeClasses(book.category)}`}
                      >
                        {book.category}
                      </span>
                    </td>
                    <td className="px-4 py-3 align-top">
                      <span className="inline-block rounded-md bg-slate-100 px-2 py-0.5 font-mono text-xs font-medium text-slate-700">
                        {book.shelfLocation}
                      </span>
                    </td>
                    <td className="px-4 py-3 align-top text-center">
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold ${
                          book.availableCopies > 0
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-rose-100 text-rose-700'
                        }`}
                      >
                        {book.availableCopies} / {book.totalCopies}
                      </span>
                    </td>
                    <td className="px-4 py-3 align-top text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEditModal(book)}
                          className="rounded-lg border border-blue-200 bg-blue-50/60 p-1.5 text-blue-700 transition hover:bg-blue-100"
                          title="Edit book"
                        >
                          <Edit2 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(book)}
                          className="rounded-lg border border-rose-200 bg-rose-50/60 p-1.5 text-rose-700 transition hover:bg-rose-100"
                          title="Delete book"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add/Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">
                {editingId ? `Edit Book (${editingId})` : 'Add New Book to Catalog'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Book ID {editingId ? '' : '(auto if blank)'}
                  </label>
                  <input
                    type="text"
                    disabled={Boolean(editingId)}
                    value={form.id}
                    onChange={(e) => setForm({ ...form, id: e.target.value })}
                    placeholder="BK-113"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 font-mono text-sm disabled:bg-slate-100"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">ISBN *</label>
                  <input
                    type="text"
                    required
                    value={form.isbn}
                    onChange={(e) => setForm({ ...form, isbn: e.target.value })}
                    placeholder="978-0134685991"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 font-mono text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Book Title *
                </label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="Effective Java (3rd Edition)"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Author(s) *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.author}
                    onChange={(e) => setForm({ ...form, author: e.target.value })}
                    placeholder="Joshua Bloch"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Category</label>
                  <input
                    list="lms-book-categories"
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                  />
                  <datalist id="lms-book-categories">
                    {state.categories.map((cat) => (
                      <option key={cat} value={cat} />
                    ))}
                  </datalist>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Total Copies *
                  </label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={form.totalCopies}
                    onChange={(e) =>
                      setForm({ ...form, totalCopies: Math.max(1, Number(e.target.value)) })
                    }
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Shelf Location *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.shelfLocation}
                    onChange={(e) => setForm({ ...form, shelfLocation: e.target.value })}
                    placeholder="Rack SE-03"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 font-mono text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Year</label>
                  <input
                    type="number"
                    value={form.year}
                    onChange={(e) => setForm({ ...form, year: e.target.value })}
                    placeholder="2024"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              {formError && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
                  {formError}
                </div>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800"
                >
                  {editingId ? 'Save Changes' : 'Add Book'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
