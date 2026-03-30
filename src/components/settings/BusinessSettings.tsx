import { useState, useEffect } from 'react';
import { useBusiness, Business } from '@/contexts/BusinessContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, Save, Building2 } from 'lucide-react';

const INDIAN_STATES = [
    '', 'Andaman and Nicobar Islands', 'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar',
    'Chandigarh', 'Chhattisgarh', 'Dadra and Nagar Haveli and Daman and Diu', 'Delhi', 'Goa',
    'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jammu and Kashmir', 'Jharkhand', 'Karnataka',
    'Kerala', 'Ladakh', 'Lakshadweep', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya',
    'Mizoram', 'Nagaland', 'Odisha', 'Puducherry', 'Punjab', 'Rajasthan', 'Sikkim',
    'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
];

export function BusinessSettings() {
    const { activeBusiness, updateBusiness } = useBusiness();
    const [form, setForm] = useState<Partial<Business>>({});
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');

    useEffect(() => {
        if (activeBusiness) {
            setForm(activeBusiness);
        }
    }, [activeBusiness]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSave = async () => {
        if (!activeBusiness) return;
        setLoading(true);
        setMessage('');

        const success = await updateBusiness(activeBusiness.id, form);
        setMessage(success ? '✅ Business details saved!' : '❌ Failed to save');
        setLoading(false);
    };

    if (!activeBusiness) {
        return (
            <div className="text-center py-12">
                <Building2 className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-medium">No business selected</h3>
                <p className="text-sm text-muted-foreground mt-1">Create a business first to manage settings.</p>
            </div>
        );
    }

    const selectClass = "w-full flex h-10 items-center rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2";

    return (
        <div className="space-y-8">
            <div>
                <h3 className="text-xl font-semibold">Business Profile</h3>
                <p className="text-sm text-muted-foreground mt-1">Update your business details. These appear on invoices.</p>
            </div>

            {/* Business Info */}
            <div className="space-y-4">
                <h4 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Basic Information</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div className="space-y-2">
                        <Label>Business Name</Label>
                        <Input name="name" value={form.name || ''} onChange={handleChange} />
                    </div>
                    <div className="space-y-2">
                        <Label>Legal Name</Label>
                        <Input name="legal_name" value={form.legal_name || ''} onChange={handleChange} />
                    </div>
                    <div className="space-y-2">
                        <Label>Email</Label>
                        <Input name="email" type="email" value={form.email || ''} onChange={handleChange} />
                    </div>
                    <div className="space-y-2">
                        <Label>Phone</Label>
                        <Input name="phone" value={form.phone || ''} onChange={handleChange} />
                    </div>
                    <div className="space-y-2 md:col-span-2">
                        <Label>Website</Label>
                        <Input name="website" value={form.website || ''} onChange={handleChange} />
                    </div>
                </div>
            </div>

            {/* Tax IDs */}
            <div className="space-y-4">
                <h4 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Tax & Registration IDs</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                    <div className="space-y-2">
                        <Label>GSTIN</Label>
                        <Input name="gstin" value={form.gstin || ''} onChange={handleChange} maxLength={15} />
                    </div>
                    <div className="space-y-2">
                        <Label>PAN</Label>
                        <Input name="pan" value={form.pan || ''} onChange={handleChange} maxLength={10} />
                    </div>
                    <div className="space-y-2">
                        <Label>CIN</Label>
                        <Input name="cin" value={form.cin || ''} onChange={handleChange} maxLength={21} />
                    </div>
                    <div className="space-y-2">
                        <Label>TAN</Label>
                        <Input name="tan" value={form.tan || ''} onChange={handleChange} maxLength={10} />
                    </div>
                    <div className="space-y-2">
                        <Label>MSME</Label>
                        <Input name="msme_udyam" value={form.msme_udyam || ''} onChange={handleChange} />
                    </div>
                    <div className="space-y-2">
                        <Label>IEC</Label>
                        <Input name="iec" value={form.iec || ''} onChange={handleChange} maxLength={10} />
                    </div>
                </div>
            </div>

            {/* Address */}
            <div className="space-y-4">
                <h4 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Address</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div className="space-y-2 md:col-span-2">
                        <Label>Address Line 1</Label>
                        <Input name="address_line1" value={form.address_line1 || ''} onChange={handleChange} />
                    </div>
                    <div className="space-y-2 md:col-span-2">
                        <Label>Address Line 2</Label>
                        <Input name="address_line2" value={form.address_line2 || ''} onChange={handleChange} />
                    </div>
                    <div className="space-y-2">
                        <Label>City</Label>
                        <Input name="city" value={form.city || ''} onChange={handleChange} />
                    </div>
                    <div className="space-y-2">
                        <Label>State</Label>
                        <select name="state" value={form.state || ''} onChange={handleChange} className={selectClass}>
                            {INDIAN_STATES.map(st => (
                                <option key={st} value={st}>{st || 'Select State'}</option>
                            ))}
                        </select>
                    </div>
                    <div className="space-y-2">
                        <Label>Pincode</Label>
                        <Input name="pincode" value={form.pincode || ''} onChange={handleChange} maxLength={6} />
                    </div>
                </div>
            </div>

            {/* Bank Details */}
            <div className="space-y-4">
                <h4 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Bank Details</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div className="space-y-2">
                        <Label>Bank Name</Label>
                        <Input name="bank_name" value={form.bank_name || ''} onChange={handleChange} />
                    </div>
                    <div className="space-y-2">
                        <Label>Account Number</Label>
                        <Input name="bank_account_number" value={form.bank_account_number || ''} onChange={handleChange} />
                    </div>
                    <div className="space-y-2">
                        <Label>IFSC Code</Label>
                        <Input name="bank_ifsc" value={form.bank_ifsc || ''} onChange={handleChange} />
                    </div>
                    <div className="space-y-2">
                        <Label>Branch</Label>
                        <Input name="bank_branch" value={form.bank_branch || ''} onChange={handleChange} />
                    </div>
                    <div className="space-y-2">
                        <Label>UPI ID</Label>
                        <Input name="bank_upi_id" value={form.bank_upi_id || ''} onChange={handleChange} />
                    </div>
                </div>
            </div>

            {/* Preferences */}
            <div className="space-y-4">
                <h4 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Invoice Preferences</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div className="space-y-2">
                        <Label>Invoice Prefix</Label>
                        <Input name="invoice_prefix" value={form.invoice_prefix || ''} onChange={handleChange} />
                    </div>
                    <div className="space-y-2">
                        <Label>Default Payment Terms</Label>
                        <select name="default_payment_terms" value={form.default_payment_terms || 'Net 30'} onChange={handleChange} className={selectClass}>
                            <option value="Due on Receipt">Due on Receipt</option>
                            <option value="Net 15">Net 15</option>
                            <option value="Net 30">Net 30</option>
                            <option value="Net 45">Net 45</option>
                            <option value="Net 60">Net 60</option>
                            <option value="Net 90">Net 90</option>
                        </select>
                    </div>
                    <div className="space-y-2 md:col-span-2">
                        <Label>Terms & Conditions</Label>
                        <textarea
                            name="terms_and_conditions"
                            value={form.terms_and_conditions || ''}
                            onChange={handleChange}
                            rows={4}
                            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
                        />
                    </div>
                </div>
            </div>

            {/* Save */}
            <div className="flex items-center justify-end gap-4 pt-4 border-t">
                {message && (
                    <p className={`text-sm font-medium ${message.includes('❌') ? 'text-destructive' : 'text-success'}`}>
                        {message}
                    </p>
                )}
                <Button onClick={handleSave} disabled={loading} className="gap-2">
                    {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                    Save Changes
                </Button>
            </div>
        </div>
    );
}
