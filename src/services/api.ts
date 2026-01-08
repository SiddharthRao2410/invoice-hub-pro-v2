/**
 * API Service Layer
 * Handles all HTTP requests to the backend
 */

const API_BASE_URL = '/api';

interface ApiResponse<T> {
  data?: T;
  error?: string;
  success: boolean;
}

/**
 * Generic fetch wrapper with error handling
 */
async function request<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    return { data, success: true };
  } catch (error) {
    console.error('API request failed:', error);
    return {
      error: error instanceof Error ? error.message : 'Unknown error occurred',
      success: false,
    };
  }
}

/**
 * Upload a file to the server
 */
export async function uploadInvoice(
  file: File,
  onProgress?: (progress: number) => void
): Promise<ApiResponse<{ id: string; filename: string }>> {
  return new Promise((resolve) => {
    // Simulate upload progress
    let progress = 0;
    const interval = setInterval(() => {
      progress += Math.random() * 20;
      if (progress >= 100) {
        progress = 100;
        clearInterval(interval);
        
        // Simulate successful upload response
        setTimeout(() => {
          resolve({
            success: true,
            data: {
              id: `inv_${Date.now()}`,
              filename: file.name,
            },
          });
        }, 500);
      }
      onProgress?.(Math.min(progress, 100));
    }, 300);
  });
}

/**
 * Fetch list of invoices
 */
export async function getInvoices(): Promise<ApiResponse<Invoice[]>> {
  // Return mock data for now
  return {
    success: true,
    data: mockInvoices,
  };
}

/**
 * Get dashboard statistics
 */
export async function getDashboardStats(): Promise<ApiResponse<DashboardStats>> {
  return {
    success: true,
    data: {
      totalInvoices: 156,
      pendingReview: 23,
      processed: 133,
      totalAmount: 84750.00,
    },
  };
}

// Types
export interface Invoice {
  id: string;
  filename: string;
  vendor: string;
  amount: number;
  date: string;
  status: 'pending' | 'processed' | 'error';
  dueDate: string;
}

export interface DashboardStats {
  totalInvoices: number;
  pendingReview: number;
  processed: number;
  totalAmount: number;
}

// Mock data
const mockInvoices: Invoice[] = [
  {
    id: 'inv_001',
    filename: 'invoice_acme_corp.pdf',
    vendor: 'Acme Corporation',
    amount: 2450.00,
    date: '2024-01-15',
    status: 'processed',
    dueDate: '2024-02-15',
  },
  {
    id: 'inv_002',
    filename: 'invoice_tech_solutions.pdf',
    vendor: 'Tech Solutions Inc',
    amount: 5800.00,
    date: '2024-01-14',
    status: 'pending',
    dueDate: '2024-02-14',
  },
  {
    id: 'inv_003',
    filename: 'invoice_cloud_services.pdf',
    vendor: 'Cloud Services Ltd',
    amount: 1200.00,
    date: '2024-01-13',
    status: 'processed',
    dueDate: '2024-02-13',
  },
  {
    id: 'inv_004',
    filename: 'invoice_office_supplies.pdf',
    vendor: 'Office Supplies Co',
    amount: 340.50,
    date: '2024-01-12',
    status: 'error',
    dueDate: '2024-02-12',
  },
  {
    id: 'inv_005',
    filename: 'invoice_marketing_agency.pdf',
    vendor: 'Marketing Agency Pro',
    amount: 7500.00,
    date: '2024-01-11',
    status: 'pending',
    dueDate: '2024-02-11',
  },
  {
    id: 'inv_006',
    filename: 'invoice_legal_services.pdf',
    vendor: 'Legal Partners LLP',
    amount: 3200.00,
    date: '2024-01-10',
    status: 'processed',
    dueDate: '2024-02-10',
  },
];
