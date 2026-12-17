import React, { useState } from 'react';
import { Plus, Pencil, Trash2, Check, X } from 'lucide-react';
import type { LevelCatalogEntry } from '../lib/api';
import { createMaterialEntry, deleteMaterialEntry, updateMaterialEntry } from '../lib/api';
import type { MaterialSpec, ProductType } from '../shared/engineering';

interface CatalogViewProps {
  levels: LevelCatalogEntry[];
  materials: MaterialSpec[];
  onMaterialsChanged: (next: MaterialSpec[]) => void;
}

export const CatalogView: React.FC<CatalogViewProps> = ({
  levels,
  materials,
  onMaterialsChanged,
}) => {
  const [filterProduct, setFilterProduct] = useState<'all' | ProductType>('all');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const [formState, setFormState] = useState({
    productType: 'bottle' as ProductType,
    name: '',
    category: 'Composite',
    cost: '6.00',
    durability: '8.0',
    weightGrams: '210',
    sustainability: '8.5',
    suitability: '',
    description: '',
    swatchHex: '#2DCED9',
  });

  const [editCost, setEditCost] = useState('');
  const [editDurability, setEditDurability] = useState('');
  const [editName, setEditName] = useState('');

  const visibleMaterials =
    filterProduct === 'all'
      ? materials
      : materials.filter((m) => m.productType === filterProduct);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await createMaterialEntry({
        productType: formState.productType,
        name: formState.name,
        category: formState.category,
        cost: Number(formState.cost),
        durability: Number(formState.durability),
        weightGrams: Number(formState.weightGrams),
        sustainability: Number(formState.sustainability),
        suitability: formState.suitability || 'Custom engineering substrate',
        description: formState.description || 'Added via Material Catalog CRUD.',
        swatchHex: formState.swatchHex,
      });
      onMaterialsChanged([...materials, res.material]);
      setShowCreateForm(false);
      setFormState({ ...formState, name: '', suitability: '', description: '' });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to add material.');
    } finally {
      setBusy(false);
    }
  };

  const startEdit = (mat: MaterialSpec) => {
    setEditingId(mat.id);
    setEditName(mat.name);
    setEditCost(String(mat.cost));
    setEditDurability(String(mat.durability));
  };

  const handleSaveEdit = async (materialId: string) => {
    setBusy(true);
    setError(null);
    try {
      const res = await updateMaterialEntry(materialId, {
        name: editName,
        cost: Number(editCost),
        durability: Number(editDurability),
      });
      onMaterialsChanged(materials.map((m) => (m.id === materialId ? res.material : m)));
      setEditingId(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Update failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (materialId: string) => {
    setBusy(true);
    setError(null);
    try {
      await deleteMaterialEntry(materialId);
      onMaterialsChanged(materials.filter((m) => m.id !== materialId));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Delete failed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-10 sm:py-12 space-y-10">
      <div>
        <p className="text-xs font-semibold text-[#0E7490]">Reference Library</p>
        <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-slate-900">
          Product & Engineering Material Catalog
        </h1>
        <p className="mt-2 text-sm text-slate-600 max-w-2xl">
          Inspect the reference product lines and manage engineering materials used across the Water Bottle, Study Lamp, and School Bag studios.
        </p>
      </div>

      {/* Product Reference Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {levels.map((lvl) => (
          <div
            key={lvl.level}
            className="rounded-2xl border border-slate-200 bg-white overflow-hidden flex flex-col"
          >
            <div className="aspect-[4/3] bg-slate-100">
              <img
                src={lvl.imagePath}
                alt={lvl.title}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="p-5 space-y-2">
              <div className="text-xs text-slate-500">
                Level {lvl.level} · {lvl.difficulty} · Budget ${lvl.budget.toFixed(2)}
              </div>
              <h2 className="font-display text-lg font-bold text-slate-900">{lvl.title}</h2>
              <p className="text-xs text-slate-600 leading-relaxed">{lvl.scenario}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Materials CRUD Section */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-xl font-bold text-slate-900">
              Material Specifications Database
            </h2>
            <p className="text-xs text-slate-500">
              Baseline materials plus custom substrates persisted in PostgreSQL and available inside the Design Studio.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-lg bg-slate-100 p-1">
              {(['all', 'bottle', 'lamp', 'bag'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setFilterProduct(tab)}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold capitalize transition-colors ${
                    filterProduct === tab
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setShowCreateForm((v) => !v)}
              className="pm-gradient inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold text-slate-950"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Material</span>
            </button>
          </div>
        </div>

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800">
            {error}
          </div>
        )}

        {showCreateForm && (
          <form
            onSubmit={handleCreate}
            className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3"
          >
            <label className="text-xs font-semibold text-slate-700">
              Target Product
              <select
                value={formState.productType}
                onChange={(e) =>
                  setFormState({ ...formState, productType: e.target.value as ProductType })
                }
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
              >
                <option value="bottle">Water Bottle</option>
                <option value="lamp">Study Lamp</option>
                <option value="bag">School Bag</option>
              </select>
            </label>

            <label className="text-xs font-semibold text-slate-700">
              Material Name
              <input
                type="text"
                required
                minLength={2}
                maxLength={80}
                value={formState.name}
                onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                placeholder="e.g., Bio-Resin Composite"
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
              />
            </label>

            <label className="text-xs font-semibold text-slate-700">
              Category
              <input
                type="text"
                required
                value={formState.category}
                onChange={(e) => setFormState({ ...formState, category: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
              />
            </label>

            <label className="text-xs font-semibold text-slate-700">
              Unit Cost ($1–$40)
              <input
                type="number"
                step="0.5"
                min="1"
                max="40"
                required
                value={formState.cost}
                onChange={(e) => setFormState({ ...formState, cost: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-mono"
              />
            </label>

            <label className="text-xs font-semibold text-slate-700">
              Durability (1–10)
              <input
                type="number"
                step="0.5"
                min="1"
                max="10"
                required
                value={formState.durability}
                onChange={(e) => setFormState({ ...formState, durability: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-mono"
              />
            </label>

            <label className="text-xs font-semibold text-slate-700">
              Weight (grams)
              <input
                type="number"
                min="50"
                max="2000"
                required
                value={formState.weightGrams}
                onChange={(e) => setFormState({ ...formState, weightGrams: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-mono"
              />
            </label>

            <label className="sm:col-span-2 lg:col-span-3 text-xs font-semibold text-slate-700">
              Engineering Suitability Note
              <input
                type="text"
                value={formState.suitability}
                onChange={(e) => setFormState({ ...formState, suitability: e.target.value })}
                placeholder="Describe strength, weight, or thermal trade-offs..."
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
              />
            </label>

            <div className="sm:col-span-2 lg:col-span-3 flex items-center gap-2 pt-1">
              <button
                type="submit"
                disabled={busy}
                className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-slate-800 disabled:opacity-60"
              >
                {busy ? 'Saving...' : 'Save Material to Catalog'}
              </button>
              <button
                type="button"
                onClick={() => setShowCreateForm(false)}
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700"
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        {/* Responsive Material Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {visibleMaterials.map((mat) => {
            const isEditing = editingId === mat.id;
            return (
              <div
                key={mat.id}
                className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 flex flex-col justify-between gap-3"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                    <span className="capitalize font-medium">
                      {mat.productType} · {mat.category}
                    </span>
                    <span className="font-mono font-bold text-slate-900">
                      ${mat.cost.toFixed(2)}
                    </span>
                  </div>

                  {isEditing ? (
                    <div className="mt-2 space-y-2">
                      <input
                        type="text"
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold"
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="number"
                          step="0.5"
                          value={editCost}
                          onChange={(e) => setEditCost(e.target.value)}
                          className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-mono"
                        />
                        <input
                          type="number"
                          step="0.5"
                          value={editDurability}
                          onChange={(e) => setEditDurability(e.target.value)}
                          className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-mono"
                        />
                      </div>
                    </div>
                  ) : (
                    <>
                      <h3 className="mt-1.5 font-display text-base font-bold text-slate-900">
                        {mat.name}
                      </h3>
                      <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                        {mat.description}
                      </p>
                    </>
                  )}
                </div>

                <div className="border-t border-slate-200 pt-2.5 flex items-center justify-between gap-2 text-xs">
                  <div className="font-mono text-slate-600">
                    Dur {mat.durability}/10 · {mat.weightGrams}g
                  </div>

                  {mat.isCustom ? (
                    <div className="flex items-center gap-1">
                      {isEditing ? (
                        <>
                          <button
                            type="button"
                            onClick={() => handleSaveEdit(mat.id)}
                            aria-label="Save material changes"
                            className="rounded-md bg-emerald-600 p-1.5 text-white hover:bg-emerald-700"
                          >
                            <Check className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingId(null)}
                            aria-label="Cancel editing"
                            className="rounded-md bg-slate-200 p-1.5 text-slate-700"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() => startEdit(mat)}
                            aria-label={`Edit ${mat.name}`}
                            className="rounded-md border border-slate-300 bg-white p-1.5 text-slate-700 hover:bg-slate-100"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(mat.id)}
                            aria-label={`Delete ${mat.name}`}
                            className="rounded-md border border-red-200 bg-white p-1.5 text-red-600 hover:bg-red-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </>
                      )}
                    </div>
                  ) : (
                    <span className="text-[11px] text-slate-400">Standard</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
