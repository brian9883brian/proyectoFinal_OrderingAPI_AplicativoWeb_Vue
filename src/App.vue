<!-- src/App.vue -->
<script setup>
import { ref, onMounted } from 'vue'
import Login from './components/Login.vue'
import Register from './components/Register.vue'
import OrderManagement from './components/OrderManagement.vue'

// Estado para controlar la vista actual
const currentView = ref('login')
const isAuthenticated = ref(false)

// Al montar, verificar si ya hay sesión activa
onMounted(() => {
  const token = localStorage.getItem('authToken')
  if (token) {
    isAuthenticated.value = true
    currentView.value = 'orders'
  }
})

// Cuando el login es exitoso
const handleLoginSuccess = () => {
  isAuthenticated.value = true
  currentView.value = 'orders'
}

// Cuando el registro es exitoso
const handleRegisterSuccess = () => {
  currentView.value = 'login'
  // Opcional: puedes mostrar una notificación tipo "Registro exitoso"
}

// Ir de Login → Register
const handleGoToRegister = () => {
  currentView.value = 'register'
}

// Ir de Register → Login
const handleGoToLogin = () => {
  currentView.value = 'login'
}

// Cuando se hace logout desde OrderManagement
const handleLogout = () => {
  localStorage.removeItem('authToken')
  localStorage.removeItem('userName')
  isAuthenticated.value = false
  currentView.value = 'login'
}
</script>

<template>
  <div id="app">
    <!-- Pantalla de Login -->
    <Login 
      v-if="currentView === 'login'"
      @login-success="handleLoginSuccess"
      @go-to-register="handleGoToRegister"
    />

    <!-- Pantalla de Registro -->
    <Register 
      v-else-if="currentView === 'register'"
      @register-success="handleRegisterSuccess"
      @go-to-login="handleGoToLogin"
    />

    <!-- Pantalla principal de gestión de órdenes -->
    <OrderManagement 
      v-else-if="currentView === 'orders'"
      @logout="handleLogout"
    />
  </div>
</template>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
  background-color: #f5f5f5;
}

#app {
  min-height: 100vh;
}
</style>
