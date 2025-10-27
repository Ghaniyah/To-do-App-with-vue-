import { defineStore } from 'pinia'
import axios from 'axios'

interface User { id: number; email: string }

export const useAuthStore = defineStore('auth', {
  state: () => ({
    token: localStorage.getItem('token') || '',
    user: (localStorage.getItem('user') ? JSON.parse(localStorage.getItem('user') as string) : null) as User | null,
    isLoading: false as boolean,
    error: '' as string,
  }),
  getters: {
    isAuthenticated: (s) => !!s.token,
    apiBaseUrl: () => (import.meta as any).env?.VITE_API_BASE_URL || '',
  },
  actions: {
    async register(email: string, password: string) {
      this.isLoading = true
      this.error = ''
      try {
        const url = this.apiBaseUrl ? `${this.apiBaseUrl}/auth/register` : '/api/auth/register'
        const res = await axios.post(url, { email, password }, {
          headers: { 'Content-Type': 'application/json' },
          validateStatus: (s) => s < 500, // We'll handle 4xx manually
        })
        if (res.status >= 400) {
          const msg = (res.data && (res.data.message || res.data.error)) || 'Registration failed'
          throw new Error(msg)
        }
        // Auto-login after successful registration if backend returns token on login only
        await this.login(email, password)
      } catch (err: any) {
        this.error = err?.message || 'Network error while registering'
        throw err
      } finally {
        this.isLoading = false
      }
    },
    async login(email: string, password: string) {
      this.isLoading = true
      this.error = ''
      try {
        const url = this.apiBaseUrl ? `${this.apiBaseUrl}/auth/login` : '/api/auth/login'
        const res = await axios.post(url, { email, password }, {
          headers: { 'Content-Type': 'application/json' },
          validateStatus: (s) => s < 500,
        })
        if (res.status >= 400) {
          const msg = (res.data && (res.data.message || res.data.error)) || 'Invalid credentials'
          throw new Error(msg)
        }
        const { token, user } = res.data
        this.token = token
        this.user = user
        axios.defaults.headers.common['Authorization'] = `Bearer ${this.token}`
        localStorage.setItem('token', this.token)
        localStorage.setItem('user', JSON.stringify(this.user))
      } catch (err: any) {
        this.error = err?.message || 'Login failed'
        throw err
      } finally {
        this.isLoading = false
      }
    },
    logout() {
      this.token = ''
      this.user = null
      delete axios.defaults.headers.common['Authorization']
      localStorage.removeItem('token')
      localStorage.removeItem('user')
    },
    initFromStorage() {
      if (this.token) {
        axios.defaults.headers.common['Authorization'] = `Bearer ${this.token}`
      }
      this.error = ''
      this.isLoading = false
    }
  },
})
