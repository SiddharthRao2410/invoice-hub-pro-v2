import { useEffect, useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { useBusiness } from '@/contexts/BusinessContext';
import { Client, fetchClients, createClient, updateClient, deleteClient } from '@/services/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Users, PlusCircle, Pencil, Trash2, X, Search, Phone, Mail, MapPin } from 'lucide-react';

const INDIAN_STATES = [
    '', 'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Delhi', 'Goa',
    'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh',
    'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab', 'Rajasthan',
    'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
];

export default function Clients() {
    const { activeBusiness } = useBusiness();
    const [clients, setClients] = useState<Client[]>([]);
    const [search, setSearch] = useState('');
    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [form, setForm] = useState({
        name: '', gstin: '', pan: '', email: '', phone: '', address: '', city: '', state: '', pincode: '', notes: '',
    });

    const load = async () => {
        if (!activeBusiness) return;
        setClients(await fetchClients(activeBusiness.id));
    };

    useEffect(() => { load(); }, [activeBusiness?.id]);

    const resetForm = () => {
        setForm({ name: '', gstin: '', pan: '', email: '', phone: '', address: '', city: '', state: '', pincode: '', notes: '' });
        setEditingId(null);
        setShowForm(false);
    };

    const handleEdit = (c: Client) => {
        setForm({
            name: c.name, gstin: c.gstin || '', pan: c.pan || '', email: c.email || '',
            phone: c.phone || '', address: c.address || '', city: c.city || '',
            state: c.state || '', pincode: c.pincode || '', notes: c.notes || '',
        });
        setEditingId(c.id);
        setShowForm(true);
    };

    const handleSave = async () => {
        if (!activeBusiness || !form.name.trim()) return;

        const payload = {
            business_id: activeBusiness.id,
            name: form.name.trim(),
            gstin: form.gstin || null,
            pan: form.pan || null,
            email: form.email || null,
            phone: form.phone || null,
            address: form.address || null,
            city: form.city || null,
            state: form.state || null,
            pincode: form.pincode || null,
            notes: form.notes || null,
        };

        if (editingId) {
            await updateClient(editingId, payload);
        } else {
            await createClient(payload);
        }
        resetForm();
        await load();
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Delete this client?')) return;
        await deleteClient(id);
        await load();
    };

    const filtered = clients.filter(c =>
        c.name.toLowerCase().includes(search.toLowerCase()) ||
        (c.gstin || '').toLowerCase().includes(search.toLowerCase()) ||
        (c.email || '').toLowerCase().includes(search.toLowerCase())
    );

    const selectClass = "w-full flex h-10 items-center rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring";

    return (
        <DashboardLayout title="Clients">
            <div className="space-y-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h2 className="text-2xl font-bold text-foreground">Clients</h2>
                        <p className="text-muted-foreground">
                            Save client details for quick invoicing
                            {activeBusiness && ` — ${activeBusiness.name}`}
                        </p>
                    </div>
                    <Button onClick={() => { resetForm(); setShowForm(true); }} className="gap-2">
                        <PlusCircle className="h-4 w-4" /> Add Client
                    </Button>
                </div>

                <div className="relative max-w-md">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input placeholder="Search by name, GSTIN, email..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-10" />
                </div>

                {/* Add/Edit Form */}
                {showForm && (
                    <div className="rounded-xl border border-border bg-card p-6 shadow-sm space-y-4">
                        <div className="flex items-center justify-between">
                            <h3 className="text-lg font-semibold">{editingId ? 'Edit Client' : 'Add New Client'}</h3>
                            <button onClick={resetForm}><X className="h-5 w-5 text-muted-foreground hover:text-foreground" /></button>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div className="space-y-2">
                                <Label>Client Name *</Label>
                                <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Acme Corp" />
                            </div>
                            <div className="space-y-2">
                                <Label>GSTIN</Label>
                                <Input value={form.gstin} onChange={(e) => setForm({ ...form, gstin: e.target.value })} placeholder="22AAAAA0000A1Z5" maxLength={15} />
                            </div>
                            <div className="space-y-2">
                                <Label>PAN</Label>
                                <Input value={form.pan} onChange={(e) => setForm({ ...form, pan: e.target.value })} placeholder="AAAAA0000A" maxLength={10} />
                            </div>
                            <div className="space-y-2">
                                <Label>Email</Label>
                                <Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="client@company.com" />
                            </div>
                            <div className="space-y-2">
                                <Label>Phone</Label>
                                <Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+91 98765 43210" />
                            </div>
                            <div className="space-y-2">
                                <Label>City</Label>
                                <Input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} placeholder="Mumbai" />
                            </div>
                            <div className="space-y-2">
                                <Label>State</Label>
                                <select value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} className={selectClass}>
                                    {INDIAN_STATES.map(s => <option key={s} value={s}>{s || 'Select State'}</option>)}
                                </select>
                            </div>
                            <div className="space-y-2">
                                <Label>Pincode</Label>
                                <Input value={form.pincode} onChange={(e) => setForm({ ...form, pincode: e.target.value })} maxLength={6} />
                            </div>
                            <div className="space-y-2 md:col-span-3">
                                <Label>Address</Label>
                                <Input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} placeholder="Full billing address" />
                            </div>
                            <div className="space-y-2 md:col-span-3">
                                <Label>Notes</Label>
                                <Input value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Internal notes about this client" />
                            </div>
                        </div>
                        <div className="flex justify-end">
                            <Button onClick={handleSave} className="gap-2">{editingId ? 'Update' : 'Save'} Client</Button>
                        </div>
                    </div>
                )}

                {/* Clients Grid */}
                {filtered.length === 0 ? (
                    <div className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-border py-16 text-center">
                        <Users className="h-12 w-12 text-muted-foreground mb-4" />
                        <h3 className="text-lg font-medium">No clients yet</h3>
                        <p className="text-sm text-muted-foreground mt-1">Add clients to quickly fill invoices</p>
                    </div>
                ) : (
                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                        {filtered.map((c) => (
                            <div key={c.id} className="rounded-xl border border-border bg-card p-5 hover:shadow-sm transition-shadow">
                                <div className="flex items-start justify-between mb-3">
                                    <div>
                                        <h4 className="text-base font-semibold text-foreground">{c.name}</h4>
                                        {c.gstin && <p className="text-xs text-muted-foreground font-mono mt-0.5">GSTIN: {c.gstin}</p>}
                                    </div>
                                    <div className="flex gap-1">
                                        <button onClick={() => handleEdit(c)} className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors">
                                            <Pencil className="h-3.5 w-3.5" />
                                        </button>
                                        <button onClick={() => handleDelete(c.id)} className="rounded-lg p-1.5 text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors">
                                            <Trash2 className="h-3.5 w-3.5" />
                                        </button>
                                    </div>
                                </div>
                                <div className="space-y-1.5 text-xs text-muted-foreground">
                                    {c.email && <div className="flex items-center gap-1.5"><Mail className="h-3 w-3" />{c.email}</div>}
                                    {c.phone && <div className="flex items-center gap-1.5"><Phone className="h-3 w-3" />{c.phone}</div>}
                                    {(c.city || c.state) && <div className="flex items-center gap-1.5"><MapPin className="h-3 w-3" />{[c.city, c.state].filter(Boolean).join(', ')}</div>}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </DashboardLayout>
    );
}
