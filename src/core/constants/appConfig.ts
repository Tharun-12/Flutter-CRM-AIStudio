export const APP_CONFIG = {
  appName: 'VyaparChat',
  appFullName: 'VyaparChat CRM',
  companyTagline: 'Business Relationship & WhatsApp Operations',
  currencySymbol: '₹',
  locale: 'en-IN',
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL || 'https://api.example.com',
  whatsappApiMode: 'simulated' as 'simulated' | 'cloud_api',
} as const;

export const API_ENDPOINTS = {
  auth: {
    login: '/api/auth/login',
    register: '/api/auth/register',
    me: '/api/auth/me',
  },
  customers: {
    list: '/api/customers',
    create: '/api/customers',
    byId: (id: string) => `/api/customers/${id}`,
    update: (id: string) => `/api/customers/${id}`,
    delete: (id: string) => `/api/customers/${id}`,
  },
  leads: {
    list: '/api/leads',
    create: '/api/leads',
    update: (id: string) => `/api/leads/${id}`,
    delete: (id: string) => `/api/leads/${id}`,
  },
  payments: {
    list: '/api/payments',
    create: '/api/payments',
    outstanding: '/api/payments/outstanding',
  },
  invoices: {
    list: '/api/invoices',
    create: '/api/invoices',
    byId: (id: string) => `/api/invoices/${id}`,
  },
  followUps: {
    list: '/api/followups',
    create: '/api/followups',
    update: (id: string) => `/api/followups/${id}`,
  },
  conversations: {
    list: '/api/conversations',
    messages: (id: string) => `/api/conversations/${id}/messages`,
    sendMessage: (id: string) => `/api/conversations/${id}/messages`,
  },
} as const;

export const GENERATED_ASSETS = {
  arjunAvatar: '/src/assets/images/avatar_arjun_reddy_1798002485389.jpg',
  priyaAvatar: '/src/assets/images/avatar_priya_sharma_1798002486862.jpg',
  karthikAvatar: '/src/assets/images/avatar_karthik_nair_1798002486385.jpg',
  ananyaAvatar: '/src/assets/images/avatar_ananya_iyer_1798002484196.jpg',
  onboardingHero: '/src/assets/images/crm_onboarding_hero_1798002487725.jpg',
} as const;
