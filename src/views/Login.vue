<template>
  <div class="container">
    <h1>Login</h1>
    <form @submit.prevent="onSubmit">
      <input v-model="email" type="email" placeholder="Email" required />
      <input v-model="password" type="password" placeholder="Password" required />
      <button type="submit">Login</button>
    </form>
    <p>
      No account?
      <router-link to="/register">Register</router-link>
    </p>
    <p v-if="error" class="error">{{ error }}</p>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAuthStore } from '../store/auth'

const email = ref('')
const password = ref('')
const error = ref('')
const router = useRouter()
const route = useRoute()
const auth = useAuthStore()

auth.initFromStorage()

const onSubmit = async () => {
  try {
    error.value = ''
    await auth.login(email.value, password.value)
    const redirect = (route.query.redirect as string) || '/todos'
    router.push(redirect)
  } catch (e: any) {
    error.value = e?.response?.data?.message || 'Login failed'
  }
}
</script>

<style scoped>
.container { max-width: 400px; margin: 60px auto; display: flex; flex-direction: column; gap: 12px; }
input { padding: 10px; border: 1px solid #ccc; border-radius: 6px; }
button { padding: 10px; border: none; background: #42b883; color: white; border-radius: 6px; cursor: pointer; }
.error { color: #c00; }
</style>
