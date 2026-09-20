const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

const request = async (path, options = {}) => {
  const token = localStorage.getItem('resume-review-token')
  const headers = options.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }
  if (token) headers.Authorization = `Bearer ${token}`
  const response = await fetch(`${API_URL}${path}`, { ...options, headers: { ...headers, ...options.headers } })
  const data = response.status === 204 ? null : await response.json()
  if (!response.ok) throw new Error(data?.message || 'Something went wrong.')
  return data
}

export const auth = {
  login: (email, password) => request('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
  register: (name, email, password) => request('/auth/register', { method: 'POST', body: JSON.stringify({ name, email, password }) }),
  me: () => request('/auth/me'),
}
export const getAnalyses = () => request('/analyses')
export const analyzeResume = (file) => { const body = new FormData(); body.append('resume', file); return request('/analyze', { method: 'POST', body }) }
export const deleteAnalysis = (id) => request(`/analyses/${id}`, { method: 'DELETE' })
