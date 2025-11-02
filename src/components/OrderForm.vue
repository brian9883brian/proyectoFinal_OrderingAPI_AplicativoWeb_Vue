<!-- src/components/OrderForm.vue -->
<template>
  <div class="tab-content order-form-view">
    <h2>{{ isEditing ? 'Editar Orden' : 'Agregar Nueva Orden' }}</h2>
    
    <form @submit.prevent="guardarOrden" novalidate class="order-form">
      <div v-if="isEditing" class="edit-notice">
        <p>⚠️ Editando Orden #{{ newOrder.id }}</p>
      </div>

      <div class="form-columns">
        <div class="form-column">
          <div class="form-group">
            <label>Username *</label>
            <input v-model.trim="newOrder.userName" type="text" required :disabled="true" />
          </div>

          <div class="form-group">
            <label>Nombre *</label>
            <input v-model.trim="newOrder.firstName" type="text" required @input="soloLetras('firstName')" />
          </div>

          <div class="form-group">
            <label>Apellido *</label>
            <input v-model.trim="newOrder.lastName" type="text" required @input="soloLetras('lastName')" />
          </div>

          <div class="form-group">
            <label>Email *</label>
            <input v-model.trim="newOrder.emailAddress" type="email" required />
          </div>

          <div class="form-group">
            <label>Dirección *</label>
            <input v-model.trim="newOrder.addressLine" type="text" required />
          </div>
        </div>

        <div class="form-column">
          <div class="form-group">
            <label>País *</label>
            <input v-model.trim="newOrder.country" type="text" required @input="soloLetras('country')" />
          </div>

          <div class="form-group">
            <label>Estado *</label>
            <input v-model.trim="newOrder.state" type="text" required @input="soloLetras('state')" />
          </div>

          <div class="form-group">
            <label>Código Postal *</label>
            <input v-model.trim="newOrder.zipCode" type="text" required maxlength="5" @input="soloNumeros('zipCode')" />
          </div>

          <div class="form-group">
            <label>Total (USD) *</label>
            <input v-model.number="newOrder.totalPrice" type="number" step="0.01" min="0.01" required @input="validarTotal" />
          </div>
        </div>

        <div class="form-column">
          <div class="form-group">
            <label>Nombre en Tarjeta *</label>
            <input v-model.trim="newOrder.cardName" type="text" required @input="soloLetras('cardName')" />
          </div>

          <div class="form-group">
            <label>Número de Tarjeta *</label>
            <input v-model.trim="newOrder.cardNumber" type="text" required maxlength="12" @input="soloNumeros('cardNumber')" />
          </div>

          <div class="form-group">
            <label>Expiración *</label>
            <input v-model.trim="newOrder.expiration" type="text" placeholder="MM/AAAA" required @input="formatoExpiration" />
          </div>

          <div class="form-group">
            <label>CVV *</label>
            <input v-model.trim="newOrder.cvv" type="password" required maxlength="4" @input="soloNumeros('cvv')" />
          </div>

          <div class="form-group">
            <label>Método de Pago *</label>
            <select v-model.number="newOrder.paymentMethod" required>
              <option value="1">Método 1</option>
              <option value="2">Método 2</option>
              <option value="3">Método 3</option>
            </select>
          </div>
        </div>
      </div>

      <div class="button-group">
        <button type="submit" class="primary-btn">
          {{ isEditing ? 'Actualizar Orden' : 'Guardar Orden' }}
        </button>
        <button v-if="isEditing" type="button" class="cancel-btn" @click="cancelarEdicion">
          Cancelar Edición
        </button>
        <button type="button" class="clear-btn" @click="limpiarFormulario">Limpiar</button>
      </div>
    </form>

    <div v-if="mensaje" :class="['mensaje', mensajeType]">{{ mensaje }}</div>
  </div>
</template>

<script>
import axios from "axios";

export default {
  name: "OrderForm",
  props: {
    apiUrl: {
      type: String,
      required: true
    },
    currentUser: {
      type: String,
      default: ""
    }
  },
  data() {
    return {
      isEditing: false,
      newOrder: {
        id: null,
        userName: this.currentUser,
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
        paymentMethod: 1,
      },
      mensaje: "",
      mensajeType: "info",
    };
  },
  methods: {
    soloLetras(campo) {
      this.newOrder[campo] = this.newOrder[campo].replace(/[^A-Za-záéíóúÁÉÍÓÚñÑ\s]/g, "");
    },

    soloNumeros(campo) {
      this.newOrder[campo] = this.newOrder[campo].replace(/[^0-9]/g, "");
    },

    formatoExpiration() {
      let value = this.newOrder.expiration.replace(/[^0-9/]/g, "");
      if (value.length >= 2 && !value.includes("/")) value = value.substring(0, 2) + "/" + value.substring(2);
      if (value.length > 7) value = value.substring(0, 7);
      this.newOrder.expiration = value;
    },

    validarTotal() {
      if (this.newOrder.totalPrice < 0.01) {
        this.newOrder.totalPrice = 0.01;
      }
    },

    validarCampos(order) {
      const soloLetras = /^[A-Za-záéíóúÁÉÍÓÚñÑ\s]+$/;
      const expirationRegex = /^(0[1-9]|1[0-2])\/\d{4}$/;

      if (!order.userName) return "El username es obligatorio";
      if (!order.firstName) return "El nombre es obligatorio";
      if (!order.lastName) return "El apellido es obligatorio";
      if (!order.emailAddress) return "El email es obligatorio";
      if (!order.emailAddress.includes("@")) return "Formato de email inválido";
      if (!order.addressLine) return "La dirección es obligatoria";
      if (!order.country) return "El país es obligatorio";
      if (!order.state) return "El estado es obligatorio";
      if (!order.zipCode) return "El código postal es obligatorio";
      if (order.totalPrice <= 0) return "El total debe ser mayor a 0";
      if (!order.cardName) return "El nombre en tarjeta es obligatorio";
      if (!order.cardNumber) return "El número de tarjeta es obligatorio";
      if (!order.expiration) return "La expiración es obligatoria";
      if (!order.cvv) return "El CVV es obligatorio";

      if (!soloLetras.test(order.firstName)) return "El nombre solo debe contener letras";
      if (!soloLetras.test(order.lastName)) return "El apellido solo debe contener letras";
      if (!soloLetras.test(order.cardName)) return "El nombre en tarjeta solo debe contener letras";
      if (!soloLetras.test(order.country)) return "El país solo debe contener letras";
      if (!soloLetras.test(order.state)) return "El estado solo debe contener letras";

      if (!/^[0-9]{5}$/.test(order.zipCode)) return "El código postal debe tener exactamente 5 números";
      if (!/^[0-9]{12}$/.test(order.cardNumber)) return "El número de tarjeta debe tener exactamente 12 números";
      if (!/^[0-9]{4}$/.test(order.cvv)) return "El CVV debe tener exactamente 4 números";
      if (!expirationRegex.test(order.expiration)) return "Formato de expiración inválido (MM/AAAA)";

      return null;
    },

    async guardarOrden() {
      const error = this.validarCampos(this.newOrder);
      if (error) {
        this.showMessage(error, "error");
        return;
      }

      try {
        if (this.isEditing && this.newOrder.id) {
          await axios.put(this.apiUrl, {
            ...this.newOrder,
            payMentMethod: this.newOrder.paymentMethod,
          });
          this.showMessage("Orden actualizada correctamente", "success");
          this.isEditing = false;
        } else {
          const { id, ...payload } = this.newOrder;
          await axios.post(this.apiUrl, payload);
          this.showMessage("Orden creada correctamente", "success");
        }

        this.limpiarFormulario();
        this.$emit("orden-guardada");
      } catch (error) {
        if (this.isEditing) {
          this.showMessage("Error al actualizar la orden", "error");
        } else {
          this.showMessage("Error al crear la orden", "error");
        }
      }
    },

    cargarParaEdicion(order) {
      this.newOrder = { 
        ...order,
        paymentMethod: order.payMentMethod
      };
      this.isEditing = true;
      this.showMessage("Orden cargada para editar. Modifica los campos necesarios.", "info");
    },

    cancelarEdicion() {
      this.isEditing = false;
      this.limpiarFormulario();
      this.showMessage("Edición cancelada", "info");
    },

    limpiarFormulario() {
      this.newOrder = {
        id: null,
        userName: this.currentUser,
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
        paymentMethod: 1,
      };
      this.isEditing = false;
    },

    showMessage(text, type) {
      this.mensaje = text;
      this.mensajeType = type;
      setTimeout(() => {
        if (this.mensaje === text) this.mensaje = "";
      }, 5000);
    },
  },
  watch: {
    currentUser(newUser) {
      if (!this.isEditing) {
        this.newOrder.userName = newUser;
      }
    }
  }
};
</script>

<style src="../css/OrderForm.css" scoped></style>