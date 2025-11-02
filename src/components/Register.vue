<!-- src/components/Register.vue -->
<script setup>
import { ref } from 'vue'

// Estados reactivos
const email = ref('')
const username = ref('')
const password = ref('')
const loading = ref(false)
const error = ref('')
const success = ref(false)

// Emit para comunicarse con el componente padre
const emit = defineEmits(['register-success', 'go-to-login'])

// Función para limpiar errores
const clearError = () => {
  error.value = ''
}

// Función para manejar el registro
const handleRegister = async () => {
  // Validaciones básicas
  if (!email.value || !password.value || !username.value) {
    error.value = 'Todos los campos son obligatorios'
    return
  }

  if (password.value.length < 6) {
    error.value = 'La contraseña debe tener al menos 6 caracteres'
    return
  }

  loading.value = true
  error.value = ''

  try {
    const response = await fetch('http://localhost:8080/api/Auth/register', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'accept': '*/*'
      },
      body: JSON.stringify({
        userName: username.value,
        password: password.value,
        email: email.value
      })
    })

    const data = await response.json()

    if (data.message === "Usuario registrado correctamente") {
      success.value = true
      // Limpiar formulario
      email.value = ''
      username.value = ''
      password.value = ''
      
      // Redirigir después de 2 segundos
      setTimeout(() => {
        emit('register-success')
      }, 2000)
    } else {
      error.value = data.errors && data.errors.length > 0 ? data.errors[0] : 'Error en el registro'
    }
  } catch (err) {
    error.value = 'Error de conexión: ' + err.message
  } finally {
    loading.value = false
  }
}

// Función para ir al login
const goToLogin = () => {
  emit('go-to-login')
}
</script>

<template>
  <div class="register-container">
    <div class="register-card">
      <h2>Crear Cuenta</h2>
      
      <!-- Mensaje de éxito -->
      <div v-if="success" class="alert alert-success">
        ¡Registro exitoso! Redirigiendo al login...
      </div>
      
      <!-- Mensaje de error -->
      <div v-if="error" class="alert alert-error">
        {{ error }}
        <button @click="clearError" class="close-btn">×</button>
      </div>

      <form @submit.prevent="handleRegister" class="register-form">
        <div class="form-group">
          <label for="email">Email:</label>
          <input
            id="email"
            v-model="email"
            type="email"
            placeholder="usuario@correo.com"
            required
            :disabled="loading"
          >
        </div>

        <div class="form-group">
          <label for="username">Nombre de usuario:</label>
          <input
            id="username"
            v-model="username"
            type="text"
            placeholder="RaulMendoza"
            required
            :disabled="loading"
          >
        </div>

        <div class="form-group">
          <label for="password">Contraseña:</label>
          <input
            id="password"
            v-model="password"
            type="password"
            placeholder="Password123!"
            required
            :disabled="loading"
            minlength="6"
          >
          <small>Mínimo 6 caracteres</small>
        </div>

        <button 
          type="submit" 
          class="submit-btn"
          :disabled="loading"
        >
          <span v-if="loading">Registrando...</span>
          <span v-else>Registrarse</span>
        </button>
      </form>

      <div class="login-link">
        <p>¿Ya tienes cuenta? 
          <a href="#" @click.prevent="goToLogin" class="link">Inicia sesión</a>
        </p>
      </div>
    </div>
  </div>
</template>
<style scoped>
.register-container {
  min-height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  background: #f5f5f5;
  padding: 1rem;
}

.register-card {
  background: white;
  padding: 2rem;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  width: 100%;
  max-width: 400px;
}

h2 {
  text-align: center;
  margin-bottom: 1.5rem;
  color: #333;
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

small {
  color: #666;
  font-size: 0.8rem;
  display: block;
  margin-top: 0.25rem;
}

.submit-btn {
  width: 100%;
  padding: 0.75rem;
  background: #28a745;
  color: white;
  border: none;
  border-radius: 4px;
  font-size: 1rem;
  cursor: pointer;
  margin-top: 1rem;
  transition: background-color 0.2s;
}

.submit-btn:hover:not(:disabled) {
  background: #218838;
}

.submit-btn:disabled {
  background: #ccc;
  cursor: not-allowed;
}

.alert {
  padding: 0.75rem;
  border-radius: 4px;
  margin-bottom: 1rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.alert-success {
  background: #d4edda;
  color: #155724;
  border: 1px solid #c3e6cb;
}

.alert-error {
  background: #f8d7da;
  color: #721c24;
  border: 1px solid #f5c6cb;
}

.close-btn {
  background: none;
  border: none;
  font-size: 1.2rem;
  cursor: pointer;
  color: inherit;
}

.login-link {
  text-align: center;
  margin-top: 1.5rem;
  padding-top: 1.5rem;
  border-top: 1px solid #eee;
}

.login-link p {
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
  .register-card {
    padding: 1.5rem;
  }
}
</style>