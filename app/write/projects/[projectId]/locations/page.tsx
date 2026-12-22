'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useProject } from '@/lib/context/ProjectContext';
import { Location, LocationType } from '@/types/novel';
import { MapPin, Plus, Trash2, Edit, Users, Shield, Compass, LayoutGrid, Map as MapIcon } from 'lucide-react';

export default function LocationsPage() {
  const { data, projectId, createLocation, updateLocation, deleteLocation } = useProject();
  const { locations, characters, organizations } = data;

  const [viewMode, setViewMode] = useState<'cards' | 'map'>('cards');
  const [selectedLocId, setSelectedLocId] = useState<string | null>(locations[0]?.id || null);
  const [showNewModal, setShowNewModal] = useState(false);

  // New location form state
  const [newName, setNewName] = useState('');
  const [newType, setNewType] = useState<LocationType>('building');
  const [newRegion, setNewRegion] = useState('');
  const [newDesc, setNewDesc] = useState('');

  const selectedLoc = locations.find((l) => l.id === selectedLocId);

  const handleUpdate = (locId: string, field: string, val: any) => {
    updateLocation(locId, { [field]: val });
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    const created = createLocation({
      name: newName.trim(),
      type: newType,
      region: newRegion.trim(),
      description: newDesc.trim(),
      characterIds: [],
      organizationIds: [],
      events: '',
      secrets: '',
      coordinates: { x: Math.floor(Math.random() * 80) + 10, y: Math.floor(Math.random() * 80) + 10 },
    });
    setSelectedLocId(created.id);
    setShowNewModal(false);
    setNewName('');
    setNewRegion('');
    setNewDesc('');
  };

  return (
    <div className="p-3.5 sm:p-6 max-w-7xl mx-auto space-y-4 sm:space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 pb-4 border-b border-[#202531]">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-100 flex items-center gap-2 sm:gap-2.5">
            <MapPin className="w-5 sm:w-6 h-5 sm:h-6 text-emerald-400" />
            Story Locations & Geography
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Setting landmarks, strongholds, district zones, hidden secrets, and spatial relationships.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="flex items-center bg-[#181c25] border border-[#2a3142] rounded-xl p-1 text-xs">
            <button
              onClick={() => setViewMode('cards')}
              className={`p-1.5 rounded-lg flex items-center gap-1 transition-colors ${
                viewMode === 'cards' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              Cards
            </button>
            <button
              onClick={() => setViewMode('map')}
              className={`p-1.5 rounded-lg flex items-center gap-1 transition-colors ${
                viewMode === 'map' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <MapIcon className="w-3.5 h-3.5" />
              Spatial Map
            </button>
          </div>

          <button
            onClick={() => setShowNewModal(true)}
            className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-semibold shadow-md transition-colors"
          >
            <Plus className="w-4 h-4" />
            New Location
          </button>
        </div>
      </div>

      {locations.length === 0 ? (
        <div className="bg-[#13161c] border border-[#222733] rounded-2xl p-12 text-center space-y-3">
          <MapPin className="w-10 h-10 text-slate-600 mx-auto" />
          <h3 className="text-sm font-semibold text-slate-300">No locations added yet</h3>
          <p className="text-xs text-slate-500">
            Plot the physical places where chapters, battles, and secret meetings take place.
          </p>
          <button
            onClick={() => setShowNewModal(true)}
            className="px-4 py-2 bg-blue-600 text-white rounded-xl text-xs font-medium"
          >
            + Add First Location
          </button>
        </div>
      ) : viewMode === 'map' ? (
        /* Spatial Map View */
        <div className="bg-[#13161c] border border-[#222733] rounded-2xl p-6 relative min-h-[500px] flex flex-col justify-between overflow-hidden">
          <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
            <Compass className="w-4 h-4 text-emerald-400" />
            Spatial District Map
          </div>

          <div className="relative w-full h-[440px] bg-[#0f1218] border border-[#1f2533] rounded-xl my-3 overflow-hidden">
            {/* Grid background lines */}
            <div
              className="absolute inset-0 opacity-15"
              style={{
                backgroundImage:
                  'radial-gradient(circle, #3b82f6 1px, transparent 1px)',
                backgroundSize: '24px 24px',
              }}
            />

            {locations.map((loc) => {
              const x = loc.coordinates?.x || 50;
              const y = loc.coordinates?.y || 50;
              const isSelected = loc.id === selectedLocId;

              return (
                <div
                  key={loc.id}
                  onClick={() => setSelectedLocId(loc.id)}
                  style={{ left: `${x}%`, top: `${y}%` }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer group z-10"
                >
                  <div
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border shadow-lg backdrop-blur-md transition-all ${
                      isSelected
                        ? 'bg-emerald-600 text-white border-emerald-400 scale-110'
                        : 'bg-[#181d27]/90 text-slate-200 border-[#2b3548] hover:border-emerald-500/50'
                    }`}
                  >
                    <MapPin className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="text-xs font-semibold">{loc.name}</span>
                    <span className="text-[10px] text-slate-400">({loc.type})</span>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="text-[11px] text-slate-500">
            Click any pin on the map to inspect location dossier and events.
          </div>
        </div>
      ) : (
        /* Cards & Editor Grid View */
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Locations list */}
          <div className="space-y-2 lg:col-span-1">
            {locations.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-500 bg-[#13161c] border border-[#222733] rounded-xl space-y-2">
                <MapPin className="w-5 h-5 text-emerald-400 mx-auto opacity-60" />
                <p>No locations mapped yet.</p>
                <button
                  onClick={() => setShowNewModal(true)}
                  className="px-3 py-1 bg-emerald-600/20 text-emerald-400 border border-emerald-500/30 rounded-lg text-xs hover:bg-emerald-600/30 transition-colors"
                >
                  + Add Location
                </button>
              </div>
            ) : (
              locations.map((loc) => {
                const isSelected = loc.id === selectedLoc?.id;
              return (
                <div
                  key={loc.id}
                  onClick={() => setSelectedLocId(loc.id)}
                  className={`p-3.5 rounded-xl border cursor-pointer transition-colors ${
                    isSelected
                      ? 'bg-[#1a2322] border-emerald-500/50 text-white'
                      : 'bg-[#13161c] border-[#222733] text-slate-300 hover:bg-[#181d26]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-xs truncate">{loc.name}</span>
                    <span className="text-[10px] px-1.5 py-0.2 rounded bg-[#243331] text-emerald-300 font-mono">
                      {loc.type}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-400 truncate mt-1">
                    {loc.region || 'Region Unspecified'}
                  </div>
                </div>
              );
            }))}
          </div>

          {/* Location Dossier Editor */}
          {selectedLoc && (
            <div className="lg:col-span-2 bg-[#13161c] border border-[#222733] rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-slate-100">{selectedLoc.name}</h2>
                  <p className="text-xs text-emerald-400 mt-0.5">
                    {selectedLoc.type.toUpperCase()} • {selectedLoc.region || 'Unknown Region'}
                  </p>
                </div>
                <button
                  onClick={() => {
                    if (confirm(`Delete location ${selectedLoc.name}?`)) {
                      deleteLocation(selectedLoc.id);
                      setSelectedLocId(null);
                    }
                  }}
                  className="p-1.5 text-slate-500 hover:text-rose-400 rounded-lg hover:bg-rose-500/10 text-xs transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">
                    Location Name
                  </label>
                  <input
                    type="text"
                    value={selectedLoc.name}
                    onChange={(e) => handleUpdate(selectedLoc.id, 'name', e.target.value)}
                    className="w-full px-3 py-2 bg-[#181c25] border border-[#2a3142] rounded-lg text-xs text-slate-100 font-semibold focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">Type</label>
                  <select
                    value={selectedLoc.type}
                    onChange={(e: any) => handleUpdate(selectedLoc.id, 'type', e.target.value)}
                    className="w-full px-3 py-2 bg-[#181c25] border border-[#2a3142] rounded-lg text-xs text-slate-200 focus:outline-none"
                  >
                    <option value="city">City</option>
                    <option value="region">Region</option>
                    <option value="building">Building</option>
                    <option value="realm">Realm</option>
                    <option value="stronghold">Stronghold</option>
                    <option value="landmark">Landmark</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">Region</label>
                  <input
                    type="text"
                    value={selectedLoc.region}
                    onChange={(e) => handleUpdate(selectedLoc.id, 'region', e.target.value)}
                    className="w-full px-3 py-2 bg-[#181c25] border border-[#2a3142] rounded-lg text-xs text-slate-200 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Description</label>
                <textarea
                  rows={3}
                  value={selectedLoc.description}
                  onChange={(e) => handleUpdate(selectedLoc.id, 'description', e.target.value)}
                  placeholder="Atmosphere, sensory details, architectural layout..."
                  className="w-full px-3 py-2 bg-[#181c25] border border-[#2a3142] rounded-lg text-xs text-slate-200 focus:outline-none leading-relaxed"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">
                    Historical / Story Events
                  </label>
                  <textarea
                    rows={2}
                    value={selectedLoc.events}
                    onChange={(e) => handleUpdate(selectedLoc.id, 'events', e.target.value)}
                    placeholder="Crucial plot incidents that take place here..."
                    className="w-full px-3 py-2 bg-[#181c25] border border-[#2a3142] rounded-lg text-xs text-slate-200 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">
                    Hidden Secrets & Anomalies
                  </label>
                  <textarea
                    rows={2}
                    value={selectedLoc.secrets}
                    onChange={(e) => handleUpdate(selectedLoc.id, 'secrets', e.target.value)}
                    placeholder="Subterranean leaks, forgotten relics..."
                    className="w-full px-3 py-2 bg-[#181c25] border border-[#2a3142] rounded-lg text-xs text-slate-200 focus:outline-none"
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* New Location Modal */}
      {showNewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-md bg-[#12151b] border border-[#262c3b] rounded-xl shadow-2xl p-5">
            <h3 className="text-sm font-semibold text-slate-100 mb-3">Add Story Location</h3>
            <form onSubmit={handleCreate} className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Name *</label>
                <input
                  type="text"
                  required
                  autoFocus
                  placeholder="e.g. Grand Imperial Archive"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-full px-3 py-2 bg-[#181c25] border border-[#2a3142] rounded-lg text-xs text-slate-100 focus:outline-none focus:border-blue-500"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">Type</label>
                  <select
                    value={newType}
                    onChange={(e: any) => setNewType(e.target.value)}
                    className="w-full px-3 py-2 bg-[#181c25] border border-[#2a3142] rounded-lg text-xs text-slate-200 focus:outline-none"
                  >
                    <option value="city">City</option>
                    <option value="region">Region</option>
                    <option value="building">Building</option>
                    <option value="realm">Realm</option>
                    <option value="stronghold">Stronghold</option>
                    <option value="landmark">Landmark</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">Region</label>
                  <input
                    type="text"
                    placeholder="e.g. Central Basin"
                    value={newRegion}
                    onChange={(e) => setNewRegion(e.target.value)}
                    className="w-full px-3 py-2 bg-[#181c25] border border-[#2a3142] rounded-lg text-xs text-slate-200 focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Description</label>
                <textarea
                  rows={2}
                  placeholder="Atmosphere and significance..."
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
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
                  Create
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
