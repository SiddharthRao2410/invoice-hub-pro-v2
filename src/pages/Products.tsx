import { useEffect, useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { useBusiness } from '@/contexts/BusinessContext';
import { Product, fetchProducts, createProduct, updateProduct, deleteProduct } from '@/services/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Package, PlusCircle, Pencil, Trash2, X, Search } from 'lucide-react';

export default function Products() {
    const { activeBusiness } = useBusiness();
    const [products, setProducts] = useState<Product[]>([]);
    const [search, setSearch] = useState('');
    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [form, setForm] = useState({
        name: '', description: '', default_price: 0, hsn_sac_code: '', category: '', unit: 'nos', tax_rate: 18,
    });

    const loadProducts = async () => {
        if (!activeBusiness) return;
        const data = await fetchProducts(activeBusiness.id);
        setProducts(data);
    };

    useEffect(() => { loadProducts(); }, [activeBusiness?.id]);

    const resetForm = () => {
        setForm({ name: '', description: '', default_price: 0, hsn_sac_code: '', category: '', unit: 'nos', tax_rate: 18 });
        setEditingId(null);
        setShowForm(false);
    };

    const handleEdit = (p: Product) => {
        setForm({
            name: p.name,
            description: p.description || '',
            default_price: p.default_price,
            hsn_sac_code: p.hsn_sac_code || '',
            category: p.category || '',
            unit: p.unit || 'nos',
            tax_rate: p.tax_rate || 18,
        });
        setEditingId(p.id);
        setShowForm(true);
    };

    const handleSave = async () => {
        if (!activeBusiness || !form.name.trim()) return;
        if (editingId) {
            await updateProduct(editingId, { ...form, default_price: Number(form.default_price), tax_rate: Number(form.tax_rate) });
        } else {
            await createProduct({
                business_id: activeBusiness.id,
                name: form.name.trim(),
                description: form.description || null,
                default_price: Number(form.default_price),
                hsn_sac_code: form.hsn_sac_code || null,
                category: form.category || null,
                unit: form.unit || 'nos',
                tax_rate: Number(form.tax_rate),
                is_active: true,
            });
        }
        resetForm();
        await loadProducts();
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Delete this product?')) return;
        await deleteProduct(id);
        await loadProducts();
    };

    const filtered = products.filter(p =>
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        (p.category || '').toLowerCase().includes(search.toLowerCase())
    );

    const selectClass = "w-full flex h-10 items-center rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring";

    return (
        <DashboardLayout title="Products">
            <div className="space-y-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h2 className="text-2xl font-bold text-foreground">Products & Services</h2>
                        <p className="text-muted-foreground">
                            Manage your product catalog for quick invoicing
                            {activeBusiness && ` — ${activeBusiness.name}`}
                        </p>
                    </div>
                    <Button onClick={() => { resetForm(); setShowForm(true); }} className="gap-2">
                        <PlusCircle className="h-4 w-4" /> Add Product
                    </Button>
                </div>

                {/* Search */}
                <div className="relative max-w-md">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input placeholder="Search products..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-10" />
                </div>

                {/* Add/Edit Form */}
                {showForm && (
                    <div className="rounded-xl border border-border bg-card p-6 shadow-sm space-y-4">
                        <div className="flex items-center justify-between">
                            <h3 className="text-lg font-semibold">{editingId ? 'Edit Product' : 'Add New Product'}</h3>
                            <button onClick={resetForm}><X className="h-5 w-5 text-muted-foreground hover:text-foreground" /></button>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div className="space-y-2">
                                <Label>Product Name *</Label>
                                <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Butter Chicken" />
                            </div>
                            <div className="space-y-2">
                                <Label>Price (₹)</Label>
                                <Input type="number" min={0} value={form.default_price} onChange={(e) => setForm({ ...form, default_price: Number(e.target.value) })} />
                            </div>
                            <div className="space-y-2">
                                <Label>Category</Label>
                                <Input value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} placeholder="e.g. Main Course" />
                            </div>
                            <div className="space-y-2">
                                <Label>HSN/SAC Code</Label>
                                <Input value={form.hsn_sac_code} onChange={(e) => setForm({ ...form, hsn_sac_code: e.target.value })} placeholder="9963" />
                            </div>
                            <div className="space-y-2">
                                <Label>Unit</Label>
                                <select value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} className={selectClass}>
                                    <option value="nos">Nos</option>
                                    <option value="kg">Kg</option>
                                    <option value="litre">Litre</option>
                                    <option value="meter">Meter</option>
                                    <option value="hour">Hour</option>
                                    <option value="piece">Piece</option>
                                    <option value="box">Box</option>
                                    <option value="service">Service</option>
                                </select>
                            </div>
                            <div className="space-y-2">
                                <Label>Tax Rate (%)</Label>
                                <select value={form.tax_rate} onChange={(e) => setForm({ ...form, tax_rate: Number(e.target.value) })} className={selectClass}>
                                    {[0, 5, 12, 18, 28].map(r => <option key={r} value={r}>{r}%</option>)}
                                </select>
                            </div>
                            <div className="space-y-2 md:col-span-3">
                                <Label>Description</Label>
                                <Input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Optional description" />
                            </div>
                        </div>
                        <div className="flex justify-end">
                            <Button onClick={handleSave} className="gap-2">{editingId ? 'Update' : 'Save'} Product</Button>
                        </div>
                    </div>
                )}

                {/* Products Grid */}
                {filtered.length === 0 ? (
                    <div className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-border py-16 text-center">
                        <Package className="h-12 w-12 text-muted-foreground mb-4" />
                        <h3 className="text-lg font-medium">No products yet</h3>
                        <p className="text-sm text-muted-foreground mt-1">Add products to quickly build invoices</p>
                    </div>
                ) : (
                    <div className="grid gap-3">
                        {/* Header */}
                        <div className="hidden md:grid grid-cols-[2fr_1fr_1fr_1fr_1fr_80px] gap-4 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                            <span>Product</span><span>Price</span><span>Category</span><span>HSN/SAC</span><span>Tax</span><span></span>
                        </div>
                        {filtered.map((p) => (
                            <div key={p.id} className="grid grid-cols-1 md:grid-cols-[2fr_1fr_1fr_1fr_1fr_80px] gap-4 items-center rounded-xl border border-border bg-card px-4 py-3 hover:shadow-sm transition-shadow">
                                <div>
                                    <p className="font-medium text-foreground">{p.name}</p>
                                    {p.description && <p className="text-xs text-muted-foreground">{p.description}</p>}
                                </div>
                                <span className="font-semibold text-foreground">₹{Number(p.default_price).toLocaleString('en-IN')}</span>
                                <span className="text-sm text-muted-foreground">{p.category || '—'}</span>
                                <span className="text-sm text-muted-foreground font-mono">{p.hsn_sac_code || '—'}</span>
                                <span className="text-sm text-muted-foreground">{p.tax_rate}%</span>
                                <div className="flex gap-1 justify-end">
                                    <button onClick={() => handleEdit(p)} className="rounded-lg p-2 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors">
                                        <Pencil className="h-4 w-4" />
                                    </button>
                                    <button onClick={() => handleDelete(p.id)} className="rounded-lg p-2 text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors">
                                        <Trash2 className="h-4 w-4" />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </DashboardLayout>
    );
}
