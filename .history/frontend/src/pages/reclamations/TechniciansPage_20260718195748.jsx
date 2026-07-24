import { useEffect, useState } from 'react';
import { createTechnician, listTechnicians, updateTechnician } from '../../services/reclamations/technicianService';

export default function TechniciansPage() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState({ name: '', specialty: '', phone: '' });

  async function load() {
    const data = await listTechnicians();
    setItems(data);
  }

  useEffect(() => { void load(); }, []);

  async function handleSubmit(event) {
    event.preventDefault();
    const record = await createTechnician(form);
    setItems((current) => [record, ...current]);
    setForm({ name: '', specialty: '', phone: '' });
  }

  async function toggleActive(item) {
    const updated = await updateTechnician(item.id, { active: !item.active });
    setItems((current) => current.map((row) => (row.id === item.id ? updated : row)));
  }

  return (
    <div className="space-y-4 p-6">
      <h1 className="text-2xl font-semibold">Techniciens</h1>
      <form onSubmit={handleSubmit} className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm space-y-3">
        <input className="w-full rounded-lg border p-2" placeholder="Nom" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required />
        <input className="w-full rounded-lg border p-2" placeholder="Spécialité" value={form.specialty} onChange={(event) => setForm({ ...form, specialty: event.target.value })} />
        <input className="w-full rounded-lg border p-2" placeholder="Téléphone" value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} />
        <button className="rounded-lg bg-[#D4AF37] px-4 py-2 font-semibold text-white" type="submit">Ajouter</button>
      </form>
      <div className="space-y-2">
        {items.map((item) => (
          <div key={item.id} className="flex items-center justify-between rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
            <div>
              <div className="font-semibold">{item.name}</div>
              <div className="text-sm text-gray-600">{item.specialty} • {item.phone}</div>
            </div>
            <button className={`rounded-lg px-3 py-2 ${item.active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}`} onClick={() => toggleActive(item)}>{item.active ? 'Actif' : 'Inactif'}</button>
          </div>
        ))}
      </div>
    </div>
  );
}
