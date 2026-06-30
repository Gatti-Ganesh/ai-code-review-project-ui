import api from './api'

export const authService = {
  login: (email, password) =>
    api.post('/api/v1/auth/login', { email, password }).then(r => r.data),

  register: (email, password, name) =>
    api.post('/api/v1/auth/register', { email, password, name }).then(r => r.data),
}
