import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface WholesellerApplication {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  companyName: string;
  taxId: string;
  phone: string;
  category: string;
  pitch: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  createdAt: string;
}

interface WholesellerState {
  applications: WholesellerApplication[];
  approvedEmails: string[];
  submitApplication: (input: Omit<WholesellerApplication, 'id' | 'status' | 'createdAt'>) => Promise<{ success: boolean; error?: string }>;
  approveApplication: (id: string) => void;
  rejectApplication: (id: string) => void;
  isApprovedWholeseller: (email?: string | null) => boolean;
  getApplicationForEmail: (email?: string | null) => WholesellerApplication | undefined;
}

const INITIAL_APPLICATIONS: WholesellerApplication[] = [
  {
    id: 'app-1',
    userId: 'usr-partner-1',
    userName: 'Marcus Vance',
    userEmail: 'marcus@audioelectronics.com',
    companyName: 'Vance Audio Solutions LLC',
    taxId: 'US-TAX-889123',
    phone: '+1 (415) 889-1029',
    category: 'Audio & Sound Equipment',
    pitch: 'We manufacture ANC wireless studio headphones looking to distribute via NexCart B2B platform.',
    status: 'APPROVED',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 3).toISOString(),
  },
];

export const useWholesellerStore = create<WholesellerState>()(
  persist(
    (set, get) => ({
      applications: INITIAL_APPLICATIONS,
      approvedEmails: ['marcus@audioelectronics.com'],

      submitApplication: async (input) => {
        const existing = get().applications.find(
          (a) => a.userEmail.toLowerCase() === input.userEmail.toLowerCase()
        );
        if (existing && existing.status === 'PENDING') {
          return { success: false, error: 'You already have an active application under review.' };
        }

        const newApp: WholesellerApplication = {
          ...input,
          id: `app-${Date.now()}`,
          status: 'PENDING',
          createdAt: new Date().toISOString(),
        };

        set((state) => ({
          applications: [newApp, ...state.applications.filter((a) => a.userEmail.toLowerCase() !== input.userEmail.toLowerCase())],
        }));

        return { success: true };
      },

      approveApplication: (id) => {
        set((state) => {
          const app = state.applications.find((a) => a.id === id);
          const emailToAdd = app ? app.userEmail.toLowerCase() : null;
          return {
            applications: state.applications.map((a) => (a.id === id ? { ...a, status: 'APPROVED' } : a)),
            approvedEmails: emailToAdd && !state.approvedEmails.includes(emailToAdd)
              ? [...state.approvedEmails, emailToAdd]
              : state.approvedEmails,
          };
        });
      },

      rejectApplication: (id) => {
        set((state) => ({
          applications: state.applications.map((a) => (a.id === id ? { ...a, status: 'REJECTED' } : a)),
        }));
      },

      isApprovedWholeseller: (email) => {
        if (!email) return false;
        const lower = email.toLowerCase().trim();
        const app = get().applications.find((a) => a.userEmail.toLowerCase() === lower);
        return Boolean(get().approvedEmails.includes(lower) || app?.status === 'APPROVED');
      },

      getApplicationForEmail: (email) => {
        if (!email) return undefined;
        const lower = email.toLowerCase().trim();
        return get().applications.find((a) => a.userEmail.toLowerCase() === lower);
      },
    }),
    {
      name: 'nexcart-wholeseller-storage',
    }
  )
);
