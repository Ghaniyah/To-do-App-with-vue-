<template>
  <div class="container">
    <header>
      <h1>Todos</h1>
      <div class="spacer" />
      <button @click="logout">Logout</button>
    </header>
    <form @submit.prevent="add">
      <input v-model="title" placeholder="New todo" required />
      <button type="submit">Add</button>
    </form>
    <ul>
      <li v-for="t in todos.list" :key="t.id">
        <label>
          <input type="checkbox" :checked="t.completed" @change="toggle(t.id)" />
          <span :class="{ done: t.completed }">{{ t.title }}</span>
        </label>
        <button class="danger" @click="remove(t.id)">Delete</button>
      </li>
    </ul>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useTodosStore } from '../store/todos'
import { useAuthStore } from '../store/auth'

const router = useRouter()
const todos = useTodosStore()
const auth = useAuthStore()

const title = ref('')

onMounted(async () => {
  auth.initFromStorage()
  if (!auth.isAuthenticated) {
    router.push('/login')
    return
  }
  await todos.fetchTodos()
})

const add = async () => {
  await todos.addTodo(title.value)
  title.value = ''
}
const toggle = async (id: number) => {
  await todos.toggleTodo(id)
}
const remove = async (id: number) => {
  await todos.deleteTodo(id)
}
const logout = () => {
  auth.logout()
  router.push('/login')
}
</script>

<style scoped>
.container { max-width: 600px; margin: 40px auto; }
header { display: flex; align-items: center; gap: 12px; }
.spacer { flex: 1; }
form { display: flex; gap: 8px; margin: 16px 0; }
input { padding: 8px; border: 1px solid #ccc; border-radius: 6px; }
button { padding: 8px 12px; border: none; border-radius: 6px; cursor: pointer; background: #42b883; color: white; }
button.danger { background: #d33; }
ul { list-style: none; padding: 0; }
li { display: flex; align-items: center; gap: 8px; margin: 8px 0; }
.done { text-decoration: line-through; color: #888; }
</style>
