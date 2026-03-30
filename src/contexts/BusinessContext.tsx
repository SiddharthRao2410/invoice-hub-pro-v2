import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';

export interface Business {
    id: string;
    name: string;
    legal_name: string | null;
    gstin: string | null;
    pan: string | null;
    cin: string | null;
    tan: string | null;
    msme_udyam: string | null;
    iec: string | null;
    email: string | null;
    phone: string | null;
    website: string | null;
    address_line1: string | null;
    address_line2: string | null;
    city: string | null;
    state: string | null;
    pincode: string | null;
    country: string | null;
    bank_name: string | null;
    bank_account_number: string | null;
    bank_ifsc: string | null;
    bank_branch: string | null;
    bank_upi_id: string | null;
    logo_url: string | null;
    default_payment_terms: string | null;
    default_notes: string | null;
    terms_and_conditions: string | null;
    invoice_prefix: string | null;
    next_invoice_number: number | null;
    created_at: string;
    updated_at: string;
}

interface BusinessContextType {
    businesses: Business[];
    activeBusiness: Business | null;
    loading: boolean;
    switchBusiness: (businessId: string) => void;
    refreshBusinesses: () => Promise<void>;
    createBusiness: (data: Partial<Business>) => Promise<{ id: string; error?: string } | null>;
    updateBusiness: (id: string, data: Partial<Business>) => Promise<boolean>;
}

const BusinessContext = createContext<BusinessContextType | undefined>(undefined);

const ACTIVE_BIZ_KEY = 'invoiceai_active_business';

export function BusinessProvider({ children }: { children: ReactNode }) {
    const { user } = useAuth();
    const [businesses, setBusinesses] = useState<Business[]>([]);
    const [activeBusiness, setActiveBusiness] = useState<Business | null>(null);
    const [loading, setLoading] = useState(true);

    const fetchBusinesses = async () => {
        if (!user) {
            setBusinesses([]);
            setActiveBusiness(null);
            setLoading(false);
            return;
        }

        try {
            // Get user's businesses via junction table
            const { data: userBiz, error: junctionError } = await supabase
                .from('user_businesses')
                .select('business_id, is_default')
                .eq('user_id', user.id);

            if (junctionError || !userBiz || userBiz.length === 0) {
                setBusinesses([]);
                setActiveBusiness(null);
                setLoading(false);
                return;
            }

            const businessIds = userBiz.map(ub => ub.business_id);

            const { data: bizData, error: bizError } = await supabase
                .from('businesses')
                .select('*')
                .in('id', businessIds)
                .order('created_at', { ascending: true });

            if (bizError || !bizData) {
                setBusinesses([]);
                setActiveBusiness(null);
                setLoading(false);
                return;
            }

            setBusinesses(bizData as Business[]);

            // Determine active business
            const storedId = localStorage.getItem(ACTIVE_BIZ_KEY);
            const defaultBiz = userBiz.find(ub => ub.is_default);
            const activeBizId = storedId || defaultBiz?.business_id || bizData[0]?.id;
            const active = bizData.find(b => b.id === activeBizId) || bizData[0];

            if (active) {
                setActiveBusiness(active as Business);
                localStorage.setItem(ACTIVE_BIZ_KEY, active.id);
            }
        } catch (err) {
            console.error('Error fetching businesses:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchBusinesses();
    }, [user]);

    const switchBusiness = (businessId: string) => {
        const biz = businesses.find(b => b.id === businessId);
        if (biz) {
            setActiveBusiness(biz);
            localStorage.setItem(ACTIVE_BIZ_KEY, businessId);
        }
    };

    const createBusiness = async (data: Partial<Business>): Promise<{ id: string; error?: string } | null> => {
        if (!user) return null;

        try {
            const { data: newBiz, error } = await supabase
                .from('businesses')
                .insert(data)
                .select()
                .single();

            if (error) {
                console.error('Error creating business:', error);
                return { id: '', error: `Business insert failed: ${error.message} (Code: ${error.code})` };
            }
            if (!newBiz) {
                return { id: '', error: 'Business insert returned no data' };
            }

            // Create junction
            const { error: junctionError } = await supabase
                .from('user_businesses')
                .insert({
                    user_id: user.id,
                    business_id: newBiz.id,
                    role: 'owner',
                    is_default: businesses.length === 0,
                });

            if (junctionError) {
                console.error('Error linking business:', junctionError);
                return { id: '', error: `Linking failed: ${junctionError.message} (Code: ${junctionError.code})` };
            }

            await fetchBusinesses();
            return { id: newBiz.id };
        } catch (err) {
            console.error('Unexpected error:', err);
            return { id: '', error: String(err) };
        }
    };

    const updateBusiness = async (id: string, data: Partial<Business>): Promise<boolean> => {
        const { error } = await supabase
            .from('businesses')
            .update(data)
            .eq('id', id);

        if (error) {
            console.error('Error updating business:', error);
            return false;
        }

        await fetchBusinesses();
        return true;
    };

    return (
        <BusinessContext.Provider value={{
            businesses,
            activeBusiness,
            loading,
            switchBusiness,
            refreshBusinesses: fetchBusinesses,
            createBusiness,
            updateBusiness,
        }}>
            {children}
        </BusinessContext.Provider>
    );
}

export function useBusiness() {
    const context = useContext(BusinessContext);
    if (!context) {
        throw new Error('useBusiness must be used within a BusinessProvider');
    }
    return context;
}
