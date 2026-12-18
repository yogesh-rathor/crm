// Temporary mock API so frontend compiles without backend
// Each function returns empty arrays/objects, mimicking real async API calls.

export const api = {
  get: async (_url: string) => ({ data: {} }),
  post: async (_url: string, _body?: unknown) => ({ data: {} }),
  put: async (_url: string, _body?: unknown) => ({ data: {} }),
  delete: async (_url: string) => ({ data: { success: true } }),

  getLeads: async () => [],
  createLead: async (_data: unknown) => ({}),
  updateLead: async (_id: string, _data: unknown) => ({}),
  deleteLead: async (_id: string) => ({ success: true }),

  getClients: async () => [],
  getProjects: async () => [],
  getFollowUps: async () => [],
};

export default api;
