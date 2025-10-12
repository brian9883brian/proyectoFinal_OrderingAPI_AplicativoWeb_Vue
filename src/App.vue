<template>
  <div class="main-container">
    <div class="left-panel">
      <h1>Gestión de Órdenes</h1>

      <!-- Buscar por username -->
      <div class="search-box">
        <input
          v-model.trim="searchUsername"
          type="text"
          placeholder="Buscar por username"
          @keyup.enter="buscarOrden"
        />
        <button @click="buscarOrden">Buscar</button>
      </div>

      <!-- Formulario de orden -->
      <form @submit.prevent="guardarOrden" novalidate class="order-form">

        <!-- Campo ID solo visible para actualizar/eliminar -->
        <div v-if="mostrarId" class="form-group">
          <label>ID (requerido para actualizar/eliminar)</label>
          <input v-model.number="order.id" type="number" min="1" />
        </div>

        <div class="form-columns">
          <div class="form-column">
            <div class="form-group">
              <label>Username</label>
              <input v-model.trim="order.userName" type="text" />
            </div>
            <div class="form-group">
              <label>Nombre</label>
              <input v-model.trim="order.firstName" type="text" />
            </div>
            <div class="form-group">
              <label>Apellido</label>
              <input v-model.trim="order.lastName" type="text" />
            </div>
            <div class="form-group">
              <label>Email</label>
              <input v-model.trim="order.emailAddress" type="email" />
            </div>
            <div class="form-group">
              <label>Dirección</label>
              <input v-model.trim="order.addressLine" type="text" />
            </div>
          </div>

          <div class="form-column">
            <div class="form-group">
              <label>País</label>
              <input v-model.trim="order.country" type="text" />
            </div>
            <div class="form-group">
              <label>Estado</label>
              <input v-model.trim="order.state" type="text" />
            </div>
            <div class="form-group">
              <label>Código Postal</label>
              <input v-model.trim="order.zipCode" type="text" />
            </div>
            <div class="form-group">
              <label>Total (USD)</label>
              <input v-model.number="order.totalPrice" type="number" step="0.01" min="0.01" />
            </div>
          </div>

          <div class="form-column">
            <div class="form-group">
              <label>Tarjeta</label>
              <input v-model.trim="order.cardNumber" type="text" placeholder="Solo números" />
            </div>
            <div class="form-group">
              <label>Expiración</label>
              <input v-model.trim="order.expiration" type="text" placeholder="MM/AAAA" />
            </div>
            <div class="form-group">
              <label>CVV</label>
              <input v-model.trim="order.cvv" type="password" placeholder="3 o 4 dígitos" />
            </div>

            <div class="button-group">
              <button type="submit" class="primary-btn">
                {{ order.id ? "Actualizar" : "Guardar" }}
              </button>

              <button
                v-if="order.id"
                type="button"
                class="delete-btn"
                @click="eliminarOrden"
              >
                Eliminar
              </button>

              <button type="button" class="clear-btn" @click="limpiarFormulario">
                Limpiar
              </button>
            </div>
          </div>
        </div>
      </form>

      <!-- Mensaje de estado -->
      <div v-if="mensaje" :class="['mensaje', mensajeType]">
        {{ mensaje }}
      </div>
    </div>
  </div>
</template>

<script>
import axios from "axios";

export default {
  name: "OrderManagement",
  data() {
    return {
      apiUrl: "http://localhost:5000/api/v1/Order",
      searchUsername: "",
      mostrarId: false,
      order: {
        id: null,
        userName: "",
        totalPrice: 0,
        firstName: "",
        lastName: "",
        emailAddress: "",
        addressLine: "",
        country: "",
        state: "",
        zipCode: "",
        cardName: "",
        cardNumber: "",
        expiration: "",
        cvv: "",
        paymentMethod: 0,
      },
      mensaje: "",
      mensajeType: "info",
    };
  },
  methods: {
    validarCampos() {
      if (!this.order.userName) return "El username es obligatorio";
      if (!this.order.firstName) return "El nombre es obligatorio";
      if (!this.order.lastName) return "El apellido es obligatorio";
      if (!this.order.emailAddress) return "El email es obligatorio";
      // Regex simple email
      if (!/^\S+@\S+\.\S+$/.test(this.order.emailAddress))
        return "Formato de email inválido";
      if (!this.order.addressLine) return "La dirección es obligatoria";
      if (!this.order.country) return "El país es obligatorio";
      if (!this.order.state) return "El estado es obligatorio";
      if (!this.order.zipCode) return "El código postal es obligatorio";
      if (this.order.totalPrice <= 0) return "El total debe ser mayor a 0";
      if (!/^\d{12,19}$/.test(this.order.cardNumber))
        return "El número de tarjeta debe tener entre 12 y 19 dígitos";
      if (!/^(0[1-9]|1[0-2])\/\d{4}$/.test(this.order.expiration))
        return "La expiración debe tener formato MM/AAAA";
      if (!/^\d{3,4}$/.test(this.order.cvv))
        return "CVV debe tener 3 o 4 dígitos";
      return null;
    },

    async buscarOrden() {
      if (!this.searchUsername.trim()) return;
      try {
        const res = await axios.get(`${this.apiUrl}/${this.searchUsername}`);
        if (res.data.length > 0) {
          this.order = { ...res.data[0] };
          this.mostrarId = true;
          this.showMessage("Orden encontrada", "success");
        } else {
          this.showMessage("No se encontró la orden", "error");
          this.limpiarFormulario();
        }
      } catch (err) {
        this.showMessage("Error al buscar la orden", "error");
        console.error(err);
      }
    },

    async guardarOrden() {
      const error = this.validarCampos();
      if (error) {
        this.showMessage(error, "error");
        return;
      }

      try {
        if (this.order.id && this.order.id > 0) {
          await axios.put(this.apiUrl, this.order);
          this.showMessage("Orden actualizada correctamente", "success");
        } else {
          const { id, ...payload } = this.order;
          const res = await axios.post(this.apiUrl, payload);
          if (res.data) this.order.id = res.data;
          this.showMessage("Orden creada correctamente", "success");
        }
        this.limpiarFormulario();
      } catch (err) {
        this.showMessage("Error al guardar la orden", "error");
        console.error(err);
      }
    },

    async eliminarOrden() {
      if (!this.order.id || this.order.id <= 0) {
        alert("Debe ingresar un ID para eliminar la orden");
        return;
      }
      if (
        confirm(
          "¿Estás seguro de que deseas eliminar esta orden? Esta acción es irreversible."
        )
      ) {
        try {
          await axios.delete(`${this.apiUrl}/${this.order.id}`);
          this.showMessage("Orden eliminada correctamente", "success");
          this.limpiarFormulario();
        } catch (err) {
          this.showMessage("Error al eliminar la orden", "error");
          console.error(err);
        }
      }
    },

    limpiarFormulario() {
      this.order = {
        id: null,
        userName: "",
        totalPrice: 0,
        firstName: "",
        lastName: "",
        emailAddress: "",
        addressLine: "",
        country: "",
        state: "",
        zipCode: "",
        cardName: "",
        cardNumber: "",
        expiration: "",
        cvv: "",
        paymentMethod: 0,
      };
      this.searchUsername = "";
      this.mostrarId = false;
      this.mensaje = "";
    },

    showMessage(text, type) {
      this.mensaje = text;
      this.mensajeType = type;
      setTimeout(() => {
        if (this.mensaje === text) this.mensaje = "";
      }, 5000);
    },
  },
};
</script>



<style scoped>
.main-container {
  background-color: #000000;
  min-height: 100vh;
  padding: 20px;
  display: flex;
  justify-content: center;
  align-items: flex-start;
}

.left-panel {
  background: #0A0A0A;
  padding: 30px;
  border-radius: 12px;
  border: 1px solid #1B2A41;
  width: 100%;
  max-width: 1400px;
}

h1 {
  color: #FFFFFF;
  text-align: center;
  margin-bottom: 30px;
  font-size: 2em;
  font-weight: 300;
}

.search-box {
  margin-bottom: 30px;
  position: relative;
}

.search-box input {
  width: 100%;
  padding: 12px 16px;
  border-radius: 8px;
  border: 1px solid #1B2A41;
  background: #000000;
  color: #FFFFFF;
  font-size: 0.95rem;
}

.search-box input:focus {
  outline: none;
  border-color: #1B2A41;
}

.search-box input.input-error {
  border-color: #cf6679;
}

.search-box button {
  position: absolute;
  right: 6px;
  top: 6px;
  padding: 8px 16px;
  background: #1B2A41;
  color: #FFFFFF;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-size: 0.9rem;
}

.search-box button:hover:not(:disabled) {
  background: #2a3d5c;
}

.search-box button:disabled {
  background: #333;
  color: #666;
  cursor: not-allowed;
}

.error-message {
  display: block;
  color: #cf6679;
  font-size: 0.85rem;
  margin-top: 5px;
}

.order-form {
  width: 100%;
}

.form-columns {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 30px;
  margin-bottom: 20px;
}

.form-column {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.form-group {
  display: flex;
  flex-direction: column;
}

.form-group label {
  color: #FFFFFF;
  margin-bottom: 8px;
  font-weight: 500;
  font-size: 0.9rem;
}

.form-group label.required::after {
  content: " *";
  color: #cf6679;
}

.form-group input {
  padding: 12px;
  background: #000000;
  border: 1px solid #1B2A41;
  border-radius: 6px;
  color: #FFFFFF;
  font-size: 0.95rem;
}

.form-group input:focus {
  outline: none;
  border-color: #1B2A41;
}

.form-group input.input-error {
  border-color: #cf6679;
}

.form-group input::placeholder {
  color: #666;
}

.button-group {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-top: 10px;
}

.button-group button {
  padding: 14px;
  border: none;
  border-radius: 8px;
  font-weight: 600;
  font-size: 0.95rem;
  cursor: pointer;
  transition: background 0.2s ease;
}

.primary-btn {
  background: #1B2A41;
  color: #FFFFFF;
}

.primary-btn:hover:not(:disabled) {
  background: #2a3d5c;
}

.primary-btn:disabled {
  background: #333;
  color: #666;
  cursor: not-allowed;
}

.delete-btn {
  background: #d32f2f;
  color: #FFFFFF;
}

.delete-btn:hover {
  background: #b71c1c;
}

.clear-btn {
  background: #333;
  color: #FFFFFF;
}

.clear-btn:hover {
  background: #444;
}

.mensaje {
  margin-top: 20px;
  padding: 14px;
  border-radius: 8px;
  text-align: center;
  font-weight: 600;
  font-size: 0.95rem;
}

.mensaje.success {
  background: rgba(76, 175, 80, 0.1);
  color: #4caf50;
  border: 1px solid #4caf50;
}

.mensaje.error {
  background: rgba(211, 47, 47, 0.1);
  color: #d32f2f;
  border: 1px solid #d32f2f;
}

.mensaje.info {
  background: rgba(27, 42, 65, 0.1);
  color: #1B2A41;
  border: 1px solid #1B2A41;
}

@media (max-width: 1200px) {
  .form-columns {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 768px) {
  .main-container {
    padding: 10px;
  }
  
  .left-panel {
    padding: 20px;
  }
  
  .form-columns {
    grid-template-columns: 1fr;
    gap: 20px;
  }
  
  h1 {
    font-size: 1.5em;
  }
  
  .button-group {
    flex-direction: column;
  }
}
</style>