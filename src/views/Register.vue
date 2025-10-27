<template>
  <div class="container">
    <h1>Register</h1>
    <form @submit.prevent="onSubmit">
      <input v-model="email" type="email" placeholder="Email" required />
      <input v-model="password" type="password" placeholder="Password (min 6)" minlength="6" required />
      <button type="submit">Create Account</button>
    </form>
    <p>
      Already have an account?
      <router-link to="/login">Login</router-link>
    </p>
    <p v-if="message" class="ok">{{ message }}</p>
    <p v-if="error" class="error">{{ error }}</p>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useAuthStore } from '../store/auth'

const email = ref('')
const password = ref('')
const message = ref('')
const error = ref('')
const auth = useAuthStore()

const onSubmit = async () => {
  try {
    message.value = ''
    error.value = ''
    await auth.register(email.value, password.value)
    message.value = 'Account created. You can now login.'
  } catch (e: any) {
    error.value = e?.response?.data?.message || 'Registration failed'
  }
}
</script>

<style scoped>
.container { max-width: 400px; margin: 60px auto; display: flex; flex-direction: column; gap: 12px; }
input { padding: 10px; border: 1px solid #ccc; border-radius: 6px; }
button { padding: 10px; border: none; background: #42b883; color: white; border-radius: 6px; cursor: pointer; }
.ok { color: #090; }
.error { color: #c00; }
</style>
