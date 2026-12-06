import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api/visitors',
  headers: { 'Content-Type': 'application/json' }
})

export const visitorApi = {
  getAll: () => api.get(''),
  getById: (id) => api.get(`/${id}`),
  create: (visitor) => api.post('', visitor),
  update: (id, visitor) => api.put(`/${id}`, visitor),
  remove: (id) => api.delete(`/${id}`),
  search: (params) => api.get('/search', { params })
}

export function getErrorMessage(error) {
  if (error.response?.data) {
    const data = error.response.data
    if (typeof data === 'string') return data
    return data.message || data.error || 'The request could not be completed.'
  }
  if (error.request) return 'Could not connect to the backend. Check that Spring Boot is running and the API URL is correct.'
  return error.message || 'Something went wrong.'
}