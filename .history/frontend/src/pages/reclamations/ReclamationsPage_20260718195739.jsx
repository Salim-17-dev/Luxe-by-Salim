import { useEffect, useMemo, useState } from 'react';
import { listReclamations, createReclamation, assignReclamation, addTimelineEntry } from '../../services/reclamations/reclamationService';
import { listTechnicians } from '../../services/reclamations/technicianService';

export default function ReclamationsPage() {
  const [items, setItems] = useState([]);
  const [technicians, setTechnicians] = useState([]);
  const [form, setForm] = useState({ title: '', description: '', category: 'autre', priority: 'medium' });
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    const [recs, techs] = await Promise.all([listReclamations(), listTechnicians()]);
    setItems(recs);
    setTechnicians(techs);
    setLoading(false);
  }

  useEffect(() => { void load(); }, []);

  async function handleSubmit(event) {
    event.preventDefault();
    const created = await createReclamation(form);
    setItems((current) => [created, ...current]);
    setForm({ title: '', description: '', category: 'autre', priority: 'medium' });
  }

  async function handleAssign(id, technicianId) {
    const updated = await assignReclamation(id, technicianId);
    setItems((current) => current.map((item) => (item.id === id ? updated : item)));
  }

  async function handleAddNote(id) {
    const message = window.prompt('Ajouter une note');
    if (!message) return;
    const entry = await addTimelineEntry(id, { type: 'note', message, createdAt: new Date().toISOString() });
    setItems((current) => current.map((item) => (item.id === id ? { ...item, timeline: [...(item.timeline || []), entry] } : item)));
  }

  const counts = useMemo(() => ({
    nouvelle: items.filter((item) => item.status === 'nouvelle').length,
    assignée: items.filter((item) => item.status === 'assignée').length,
    terminée: items.filter((item) => item.status === 'terminée').length,
  }), [items]);

  return (
    <div className="space-y-6 p-6">
      <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
        <h1 className="text-2xl font-semibold">Réclamations & Interventions</h1>
        <p className="text-sm text-gray-600">Suivi des réclamations, affectation des techniciens et historique.</p>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-2xl bg-[#D4AF37]/10 p-4">Nouvelles: {counts.nouvelle}</div>
        <div className="rounded-2xl bg-blue-50 p-4">Assignées: {counts.assignée}</div>
        <div className="rounded-2xl bg-green-50 p-4">Traitées: {counts.terminée}</div>
      </div>
      <div className="grid gap-6 lg:grid-cols-[1fr_1.3fr]">
        <form onSubmit={handleSubmit} className="space-y-3 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
          <h2 className="text-lg font-semibold">Nouvelle réclamation</h2>
          <input className="w-full rounded-lg border p-2" placeholder="Titre" value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} required />
          <textarea className="w-full rounded-lg border p-2" placeholder="Description" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} rows={4} required />
          <select className="w-full rounded-lg border p-2" value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })}>
            <option value="autre">Autre</option>
            <option value="plomberie">Plomberie</option>
            <option value="electricite">Électricité</option>
            <option value="ascenseur">Ascenseur</option>
          </select>
          <select className="w-full rounded-lg border p-2" value={form.priority} onChange={(event) => setForm({ ...form, priority: event.target.value })}>
            <option value="low">Faible</option>
            <option value="medium">Moyenne</option>
            <option value="high">Haute</option>
          </select>
          <button className="rounded-lg bg-[#D4AF37] px-4 py-2 font-semibold text-white" type="submit">Créer</button>
        </form>
        <div className="space-y-3">
          {loading ? <div>Chargement...</div> : items.map((item) => (
            <div key={item.id} className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h3 className="font-semibold">{item.title}</h3>
                  <p className="text-sm text-gray-600">{item.description}</p>
                </div>
                <span className="rounded-full bg-gray-100 px-2 py-1 text-xs uppercase">{item.status}</span>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <select className="rounded-lg border p-2" value={item.assignedTo || ''} onChange={(event) => handleAssign(item.id, event.target.value)}>
                  <option value="">Affecter un technicien</option>
                  {technicians.map((tech) => <option key={tech.id} value={tech.id}>{tech.name}</option>)}
                </select>
                <button className="rounded-lg border px-3 py-2" onClick={() => handleAddNote(item.id)}>Ajouter note</button>
              </div>
              <div className="mt-3">
                <h4 className="text-sm font-semibold">Timeline</h4>
                <ul className="mt-2 space-y-1 text-sm text-gray-700">
                  {(item.timeline || []).slice(-3).map((entry) => <li key={entry.id}>• {entry.message}</li>)}
                </ul>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
