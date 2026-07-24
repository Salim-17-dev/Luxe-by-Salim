import { useEffect, useState } from 'react';
import { createIntervention, listInterventions, updateIntervention } from '../../services/reclamations/interventionService';

export default function InterventionsPage() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState({ title: '', notes: '', status: 'planifiée' });

  async function load() {
    const data = await listInterventions();
    setItems(data);
  }

  useEffect(() => { void load(); }, []);

  async function handleSubmit(event) {
    event.preventDefault();
    const record = await createIntervention(form);
    setItems((current) => [record, ...current]);
    setForm({ title: '', notes: '', status: 'planifiée' });
  }

  async function toggleStatus(item) {
    const nextStatus = item.status === 'planifiée' ? 'en_cours' : 'terminée';
    const updated = await updateIntervention(item.id, { status: nextStatus });
    setItems((current) => current.map((row) => (row.id === item.id ? updated : row)));
  }

  return (
    <div className="space-y-4 p-6">
      <h1 className="text-2xl font-semibold">Interventions</h1>
      <form onSubmit={handleSubmit} className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm space-y-3">
        <input className="w-full rounded-lg border p-2" placeholder="Titre" value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} required />
        <textarea className="w-full rounded-lg border p-2" placeholder="Notes" value={form.notes} onChange={(event) => setForm({ ...form, notes: event.target.value })} rows={3} />
        <button className="rounded-lg bg-[#D4AF37] px-4 py-2 font-semibold text-white" type="submit">Créer</button>
      </form>
      <div className="space-y-2">
        {items.map((item) => (
          <div key={item.id} className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <div className="font-semibold">{item.title}</div>
                <div className="text-sm text-gray-600">{item.notes}</div>
              </div>
              <button className="rounded-lg bg-blue-50 px-3 py-2 text-sm" onClick={() => toggleStatus(item)}>{item.status}</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
