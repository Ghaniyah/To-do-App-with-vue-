import { defineStore } from 'pinia'
import axios from 'axios'

export interface Todo { id: number; title: string; completed: boolean; userId: number }

export const useTodosStore = defineStore('todos', {
  state: () => ({ list: [] as Todo[], loading: false }),
  actions: {
    async fetchTodos() {
      this.loading = true
      try {
        const { data } = await axios.get('/api/todos')
        this.list = data
      } finally { this.loading = false }
    },
    async addTodo(title: string) {
      const { data } = await axios.post('/api/todos', { title })
      this.list.push(data)
    },
    async toggleTodo(id: number) {
      const todo = this.list.find(t => t.id === id)
      if (!todo) return
      const { data } = await axios.patch(`/api/todos/${id}`, { completed: !todo.completed })
      Object.assign(todo, data)
    },
    async deleteTodo(id: number) {
      await axios.delete(`/api/todos/${id}`)
      this.list = this.list.filter(t => t.id !== id)
    },
  },
})
