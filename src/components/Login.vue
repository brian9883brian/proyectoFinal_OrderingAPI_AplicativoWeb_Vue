<!-- src/components/Login.vue -->
<script setup>
import { ref } from 'vue'

// Estados reactivos
const username = ref('')
const password = ref('')
const isLoading = ref(false)
const errorMessage = ref('')

// Emit para comunicarse con el componente padre
const emit = defineEmits(['login-success', 'go-to-register'])

// Función para manejar el login
const handleLogin = async () => {
  if (!username.value || !password.value) {
    errorMessage.value = 'Por favor, completa todos los campos'
    return
  }

  isLoading.value = true
  errorMessage.value = ''

  try {
    const response = await fetch('http://localhost:8080/api/Auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'accept': '*/*'
      },
      body: JSON.stringify({
        userName: username.value,
        password: password.value
      })
    })

    const data = await response.json()

    if (data.isSuccess && data.token) {
      // Guardar el token y username en localStorage
      localStorage.setItem('authToken', data.token)
      localStorage.setItem('userName', username.value)
      
      // Emitir evento de éxito
      emit('login-success')
    } else {
      errorMessage.value = data.errors ? data.errors.join(', ') : 'Error en el login'
    }
  } catch (error) {
    errorMessage.value = 'Error de conexión: ' + error.message
  } finally {
    isLoading.value = false
  }
}

// Función para ir al registro
const goToRegister = () => {
  emit('go-to-register')
}
</script>

<template>
  <div class="login-container">
    <div class="login-card">
      <h1>Iniciar Sesión</h1>
      
      <!-- Mensaje de error -->
      <div v-if="errorMessage" class="alert error">
        {{ errorMessage }}
      </div>

      <!-- Formulario de login -->
      <form @submit.prevent="handleLogin" class="login-form">
        <div class="form-group">
          <label for="username">Nombre de usuario:</label>
          <input
            id="username"
            v-model="username"
            type="text"
            placeholder="juanperez"
            required
            :disabled="isLoading"
          />
        </div>

        <div class="form-group">
          <label for="password">Contraseña:</label>
          <input
            id="password"
            v-model="password"
            type="password"
            placeholder="Tu contraseña"
            required
            :disabled="isLoading"
          />
        </div>

        <button 
          type="submit" 
          class="login-btn"
          :disabled="isLoading"
        >
          <span v-if="isLoading">Iniciando sesión...</span>
          <span v-else>Iniciar Sesión</span>
        </button>
      </form>

      <!-- Enlace para registrarse -->
      <div class="register-link">
        <p>¿No tienes cuenta? 
          <a href="#" @click.prevent="goToRegister" class="link">Regístrate aquí</a>
        </p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.login-container {
  min-height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  background: #f5f5f5;
  padding: 1rem;
}

.login-card {
  background: white;
  padding: 2rem;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  width: 100%;
  max-width: 400px;
}

h1 {
  text-align: center;
  margin-bottom: 1.5rem;
  color: #333;
  font-size: 1.5rem;
}

.form-group {
  margin-bottom: 1rem;
}

label {
  display: block;
  margin-bottom: 0.5rem;
  font-weight: bold;
  color: #555;
}

input {
  width: 100%;
  padding: 0.75rem;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 1rem;
  box-sizing: border-box;
}

input:focus {
  outline: none;
  border-color: #007bff;
}

input:disabled {
  background-color: #f8f9fa;
  cursor: not-allowed;
}

.login-btn {
  width: 100%;
  padding: 0.75rem;
  background: #007bff;
  color: white;
  border: none;
  border-radius: 4px;
  font-size: 1rem;
  cursor: pointer;
  margin-top: 1rem;
  transition: background-color 0.2s;
}

.login-btn:hover:not(:disabled) {
  background: #0056b3;
}

.login-btn:disabled {
  background: #ccc;
  cursor: not-allowed;
}

.alert {
  padding: 0.75rem;
  border-radius: 4px;
  margin-bottom: 1rem;
  text-align: center;
}

.alert.error {
  background: #f8d7da;
  color: #721c24;
  border: 1px solid #f5c6cb;
}

.register-link {
  text-align: center;
  margin-top: 1.5rem;
  padding-top: 1.5rem;
  border-top: 1px solid #eee;
}

.register-link p {
  margin: 0;
  color: #666;
}

.link {
  color: #007bff;
  text-decoration: none;
  font-weight: 500;
}

.link:hover {
  text-decoration: underline;
}

/* Responsive */
@media (max-width: 480px) {
  .login-card {
    padding: 1.5rem;
  }
  
  h1 {
    font-size: 1.3rem;
  }
}
</style>