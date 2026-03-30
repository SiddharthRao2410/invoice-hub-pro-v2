import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useBusiness } from '@/contexts/BusinessContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, Building2, ArrowRight, ArrowLeft, CheckCircle } from 'lucide-react';

const INDIAN_STATES = [
    '', 'Andaman and Nicobar Islands', 'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar',
    'Chandigarh', 'Chhattisgarh', 'Dadra and Nagar Haveli and Daman and Diu', 'Delhi', 'Goa',
    'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jammu and Kashmir', 'Jharkhand', 'Karnataka',
    'Kerala', 'Ladakh', 'Lakshadweep', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya',
    'Mizoram', 'Nagaland', 'Odisha', 'Puducherry', 'Punjab', 'Rajasthan', 'Sikkim',
    'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
];

interface BusinessFormData {
    name: string;
    legal_name: string;
    gstin: string;
    pan: string;
    cin: string;
    tan: string;
    msme_udyam: string;
    iec: string;
    email: string;
    phone: string;
    website: string;
    address_line1: string;
    address_line2: string;
    city: string;
    state: string;
    pincode: string;
    bank_name: string;
    bank_account_number: string;
    bank_ifsc: string;
    bank_branch: string;
    bank_upi_id: string;
    default_payment_terms: string;
    terms_and_conditions: string;
    invoice_prefix: string;
}

const INITIAL_FORM: BusinessFormData = {
    name: '',
    legal_name: '',
    gstin: '',
    pan: '',
    cin: '',
    tan: '',
    msme_udyam: '',
    iec: '',
    email: '',
    phone: '',
    website: '',
    address_line1: '',
    address_line2: '',
    city: '',
    state: '',
    pincode: '',
    bank_name: '',
    bank_account_number: '',
    bank_ifsc: '',
    bank_branch: '',
    bank_upi_id: '',
    default_payment_terms: 'Net 30',
    terms_and_conditions: '',
    invoice_prefix: 'INV',
};

const STEPS = [
    { title: 'Business Info', description: 'Basic business details' },
    { title: 'Tax & IDs', description: 'GSTIN, PAN, CIN, TAN' },
    { title: 'Address', description: 'Business address' },
    { title: 'Bank Details', description: 'Payment info' },
    { title: 'Preferences', description: 'Invoice defaults' },
];

export default function BusinessSetup() {
    const navigate = useNavigate();
    const { createBusiness } = useBusiness();
    const [step, setStep] = useState(0);
    const [form, setForm] = useState<BusinessFormData>(INITIAL_FORM);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const nextStep = () => {
        if (step === 0 && !form.name.trim()) {
            setError('Business name is required');
            return;
        }
        setError('');
        setStep(Math.min(step + 1, STEPS.length - 1));
    };

    const prevStep = () => {
        setError('');
        setStep(Math.max(step - 1, 0));
    };

    const handleSubmit = async () => {
        setLoading(true);
        setError('');

        const cleaned: Record<string, string | undefined> = {};
        for (const [key, value] of Object.entries(form)) {
            cleaned[key] = value.trim() || undefined;
        }

        const result = await createBusiness(cleaned);

        if (result && result.id && !result.error) {
            navigate('/dashboard');
        } else {
            const msg = result?.error || 'Unknown error';
            setError(`Failed to create business: ${msg}`);
        }

        setLoading(false);
    };

    const selectClass = "w-full flex h-10 items-center rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2";

    return (
        <div className="min-h-screen bg-background flex items-center justify-center p-4">
            <div className="w-full max-w-2xl">
                {/* Header */}
                <div className="text-center mb-8">
                    <div className="flex justify-center mb-4">
                        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10">
                            <Building2 className="h-8 w-8 text-primary" />
                        </div>
                    </div>
                    <h1 className="text-3xl font-bold text-foreground">Set Up Your Business</h1>
                    <p className="text-muted-foreground mt-2">
                        Tell us about your business to get started with invoicing
                    </p>
                </div>

                {/* Progress */}
                <div className="flex items-center justify-between mb-8 px-2">
                    {STEPS.map((s, i) => (
                        <div key={i} className="flex items-center flex-1">
                            <div className="flex flex-col items-center">
                                <div
                                    className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-semibold transition-colors ${i < step
                                        ? 'bg-primary text-primary-foreground'
                                        : i === step
                                            ? 'bg-primary text-primary-foreground ring-4 ring-primary/20'
                                            : 'bg-muted text-muted-foreground'
                                        }`}
                                >
                                    {i < step ? <CheckCircle className="h-4 w-4" /> : i + 1}
                                </div>
                                <span className="text-[10px] mt-1 text-muted-foreground hidden sm:block">{s.title}</span>
                            </div>
                            {i < STEPS.length - 1 && (
                                <div className={`flex-1 h-px mx-2 ${i < step ? 'bg-primary' : 'bg-border'}`} />
                            )}
                        </div>
                    ))}
                </div>

                {/* Form Card */}
                <div className="rounded-2xl border border-border bg-card p-8 shadow-lg">
                    <h2 className="text-xl font-semibold text-foreground mb-1">{STEPS[step].title}</h2>
                    <p className="text-sm text-muted-foreground mb-6">{STEPS[step].description}</p>

                    {error && (
                        <div className="rounded-lg bg-destructive/10 px-4 py-3 text-sm text-destructive mb-6">
                            {error}
                        </div>
                    )}

                    {/* Step 0: Business Info */}
                    {step === 0 && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                            <div className="space-y-2 md:col-span-2">
                                <Label>Business Name *</Label>
                                <Input name="name" value={form.name} onChange={handleChange} placeholder="e.g. Acme Technologies Pvt. Ltd." required />
                            </div>
                            <div className="space-y-2 md:col-span-2">
                                <Label>Legal / Registered Name</Label>
                                <Input name="legal_name" value={form.legal_name} onChange={handleChange} placeholder="As per registration documents" />
                            </div>
                            <div className="space-y-2">
                                <Label>Business Email</Label>
                                <Input name="email" type="email" value={form.email} onChange={handleChange} placeholder="billing@company.com" />
                            </div>
                            <div className="space-y-2">
                                <Label>Phone Number</Label>
                                <Input name="phone" value={form.phone} onChange={handleChange} placeholder="+91 98765 43210" />
                            </div>
                            <div className="space-y-2 md:col-span-2">
                                <Label>Website</Label>
                                <Input name="website" value={form.website} onChange={handleChange} placeholder="https://yourcompany.com" />
                            </div>
                        </div>
                    )}

                    {/* Step 1: Tax & IDs */}
                    {step === 1 && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                            <div className="space-y-2">
                                <Label>GSTIN</Label>
                                <Input name="gstin" value={form.gstin} onChange={handleChange} placeholder="22AAAAA0000A1Z5" maxLength={15} />
                                <p className="text-xs text-muted-foreground">15-character GST Identification Number</p>
                            </div>
                            <div className="space-y-2">
                                <Label>PAN</Label>
                                <Input name="pan" value={form.pan} onChange={handleChange} placeholder="AAAAA0000A" maxLength={10} />
                                <p className="text-xs text-muted-foreground">10-character Permanent Account Number</p>
                            </div>
                            <div className="space-y-2">
                                <Label>CIN</Label>
                                <Input name="cin" value={form.cin} onChange={handleChange} placeholder="U00000MH2000PTC000000" maxLength={21} />
                                <p className="text-xs text-muted-foreground">Corporate Identification Number</p>
                            </div>
                            <div className="space-y-2">
                                <Label>TAN</Label>
                                <Input name="tan" value={form.tan} onChange={handleChange} placeholder="AAAA00000A" maxLength={10} />
                                <p className="text-xs text-muted-foreground">Tax Deduction Account Number</p>
                            </div>
                            <div className="space-y-2">
                                <Label>MSME / Udyam Number</Label>
                                <Input name="msme_udyam" value={form.msme_udyam} onChange={handleChange} placeholder="UDYAM-XX-00-0000000" />
                            </div>
                            <div className="space-y-2">
                                <Label>IEC (Import/Export Code)</Label>
                                <Input name="iec" value={form.iec} onChange={handleChange} placeholder="0000000000" maxLength={10} />
                            </div>
                        </div>
                    )}

                    {/* Step 2: Address */}
                    {step === 2 && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                            <div className="space-y-2 md:col-span-2">
                                <Label>Address Line 1</Label>
                                <Input name="address_line1" value={form.address_line1} onChange={handleChange} placeholder="Building, Floor, Street" />
                            </div>
                            <div className="space-y-2 md:col-span-2">
                                <Label>Address Line 2</Label>
                                <Input name="address_line2" value={form.address_line2} onChange={handleChange} placeholder="Area, Landmark" />
                            </div>
                            <div className="space-y-2">
                                <Label>City</Label>
                                <Input name="city" value={form.city} onChange={handleChange} placeholder="e.g. Mumbai" />
                            </div>
                            <div className="space-y-2">
                                <Label>State</Label>
                                <select name="state" value={form.state} onChange={handleChange} className={selectClass}>
                                    {INDIAN_STATES.map(st => (
                                        <option key={st} value={st}>{st || 'Select State'}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="space-y-2">
                                <Label>Pincode</Label>
                                <Input name="pincode" value={form.pincode} onChange={handleChange} placeholder="400001" maxLength={6} />
                            </div>
                        </div>
                    )}

                    {/* Step 3: Bank Details */}
                    {step === 3 && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                            <div className="space-y-2 md:col-span-2">
                                <Label>Bank Name</Label>
                                <Input name="bank_name" value={form.bank_name} onChange={handleChange} placeholder="e.g. State Bank of India" />
                            </div>
                            <div className="space-y-2">
                                <Label>Account Number</Label>
                                <Input name="bank_account_number" value={form.bank_account_number} onChange={handleChange} placeholder="00000000000000" />
                            </div>
                            <div className="space-y-2">
                                <Label>IFSC Code</Label>
                                <Input name="bank_ifsc" value={form.bank_ifsc} onChange={handleChange} placeholder="SBIN0000001" maxLength={11} />
                            </div>
                            <div className="space-y-2">
                                <Label>Branch</Label>
                                <Input name="bank_branch" value={form.bank_branch} onChange={handleChange} placeholder="e.g. Andheri West" />
                            </div>
                            <div className="space-y-2">
                                <Label>UPI ID</Label>
                                <Input name="bank_upi_id" value={form.bank_upi_id} onChange={handleChange} placeholder="company@upi" />
                            </div>
                        </div>
                    )}

                    {/* Step 4: Preferences */}
                    {step === 4 && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                            <div className="space-y-2">
                                <Label>Invoice Prefix</Label>
                                <Input name="invoice_prefix" value={form.invoice_prefix} onChange={handleChange} placeholder="INV" />
                                <p className="text-xs text-muted-foreground">e.g. INV → INV-2026-001</p>
                            </div>
                            <div className="space-y-2">
                                <Label>Default Payment Terms</Label>
                                <select name="default_payment_terms" value={form.default_payment_terms} onChange={handleChange} className={selectClass}>
                                    <option value="Due on Receipt">Due on Receipt</option>
                                    <option value="Net 15">Net 15</option>
                                    <option value="Net 30">Net 30</option>
                                    <option value="Net 45">Net 45</option>
                                    <option value="Net 60">Net 60</option>
                                    <option value="Net 90">Net 90</option>
                                </select>
                            </div>
                            <div className="space-y-2 md:col-span-2">
                                <Label>Terms & Conditions (default for invoices)</Label>
                                <textarea
                                    name="terms_and_conditions"
                                    value={form.terms_and_conditions}
                                    onChange={handleChange}
                                    rows={4}
                                    placeholder="e.g. Payment is due within the specified terms. Late payments may incur interest..."
                                    className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
                                />
                            </div>
                        </div>
                    )}

                    {/* Navigation */}
                    <div className="flex items-center justify-between mt-8 pt-6 border-t">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={prevStep}
                            disabled={step === 0}
                            className="gap-2"
                        >
                            <ArrowLeft className="h-4 w-4" />
                            Back
                        </Button>

                        {step < STEPS.length - 1 ? (
                            <Button type="button" onClick={nextStep} className="gap-2">
                                Next
                                <ArrowRight className="h-4 w-4" />
                            </Button>
                        ) : (
                            <Button onClick={handleSubmit} disabled={loading} className="gap-2">
                                {loading ? (
                                    <>
                                        <Loader2 className="h-4 w-4 animate-spin" />
                                        Creating...
                                    </>
                                ) : (
                                    <>
                                        <CheckCircle className="h-4 w-4" />
                                        Create Business
                                    </>
                                )}
                            </Button>
                        )}
                    </div>
                </div>

                {/* Skip for now */}
                <div className="text-center mt-4">
                    <button
                        onClick={() => navigate('/dashboard')}
                        className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                    >
                        Skip for now →
                    </button>
                </div>
            </div>
        </div>
    );
}
