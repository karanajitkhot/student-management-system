import api from './api';

export const studentService = {
  async getAll(params = {}) {
    const cleanParams = Object.fromEntries(
      Object.entries(params).filter(([, value]) => value !== '' && value !== undefined && value !== null)
    );
    const { data } = await api.get('/students', { params: cleanParams });
    return data;
  },

  async getById(id) {
    const { data } = await api.get(`/students/${id}`);
    return data;
  },

  async create(payload) {
    const { data } = await api.post('/students', payload);
    return data;
  },

  async update(id, payload) {
    const { data } = await api.put(`/students/${id}`, payload);
    return data;
  },

  async remove(id) {
    const { data } = await api.delete(`/students/${id}`);
    return data;
  },

  async bulkUpdateStatus(ids, status) {
    const { data } = await api.patch('/students/bulk-status', { ids, status });
    return data;
  },

  async bulkDelete(ids) {
    const { data } = await api.post('/students/bulk-delete', { ids });
    return data;
  },

  async exportCsv(params = {}) {
    const cleanParams = Object.fromEntries(
      Object.entries(params).filter(([, value]) => value !== '' && value !== undefined && value !== null)
    );
    const response = await api.get('/students/export', {
      params: cleanParams,
      responseType: 'blob',
    });

    const blob = new Blob([response.data], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const disposition = response.headers['content-disposition'] || '';
    const match = disposition.match(/filename="?([^"]+)"?/i);
    const fileName = match?.[1] || `students-export-${new Date().toISOString().split('T')[0]}.csv`;

    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', fileName);
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    return fileName;
  },
};
