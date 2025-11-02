<template>
  <div class="tab-content orders-view">
    <h2>Mis Órdenes</h2>

    <!-- Estado de carga -->
    <div v-if="loading" class="loading">
      Cargando tus órdenes...
    </div>

    <!-- Lista de órdenes -->
    <div v-else class="orders-list">
      <div v-if="orders.length === 0" class="no-orders">
        <p>No tienes órdenes registradas</p>
      </div>

      <div v-else>
        <div
          v-for="order in orders"
          :key="order.id"
          class="order-card"
        >
          <div class="order-header">
            <h3>Orden #{{ order.id }}</h3>
            <div class="order-actions">
              <button @click="editar(order)" class="edit-btn">Editar</button>
              <button @click="eliminar(order.id)" class="delete-btn">Eliminar</button>
            </div>
          </div>

          <div class="order-details">
            <!-- Información básica -->
            <p>
              <strong>Cliente</strong>
              <span>{{ order.firstName }} {{ order.lastName }}</span>
            </p>
            <p>
              <strong>Email</strong>
              <span>{{ order.emailAddress }}</span>
            </p>
            <p>
              <strong>Total</strong>
              <span>${{ order.totalPrice.toFixed(2) }}</span>
            </p>
            
            <!-- Dirección -->
            <p>
              <strong>Dirección</strong>
              <span>{{ order.addressLine }}</span>
            </p>
            <p>
              <strong>Ubicación</strong>
              <span>{{ order.state }}, {{ order.country }} {{ order.zipCode }}</span>
            </p>
            
            <!-- Información de pago -->
            <p>
              <strong>Método de Pago</strong>
              <span>{{ metodoPago(order.payMentMethod) }}</span>
            </p>
            <p>
              <strong>Tarjeta</strong>
              <span>{{ formatCardNumber(order.cardNumber) }}</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import axios from "axios";

export default {
  name: "OrdersList",
  props: ["apiUrl"],
  data() {
    return {
      loading: false,
      orders: [],
      userName: "",
    };
  },
  methods: {
    async cargar() {
      this.loading = true;
      try {
        this.userName = localStorage.getItem("userName");

        if (!this.userName) {
          throw new Error("Usuario no identificado.");
        }

        const res = await axios.get(`${this.apiUrl}/${this.userName}`, {
          headers: {
            "accept": "application/json",
            Authorization: `Bearer ${localStorage.getItem("authToken") || ""}`,
          },
        });

        this.orders = Array.isArray(res.data) ? res.data : [res.data];
      } catch (error) {
        console.error("Error al cargar las órdenes:", error);
        alert("Error al cargar tus órdenes");
      } finally {
        this.loading = false;
      }
    },

    editar(order) {
      this.$emit("editar-orden", order);
    },

    async eliminar(id) {
      if (confirm("¿Eliminar esta orden?")) {
        try {
          await axios.delete(`${this.apiUrl}/${id}`, {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("authToken") || ""}`,
            },
          });
          this.cargar();
        } catch (error) {
          console.error("Error al eliminar la orden:", error);
          alert("Error al eliminar la orden");
        }
      }
    },

    metodoPago(code) {
      const map = {
        1: "Tarjeta de Crédito",
        2: "Tarjeta de Débito", 
        3: "PayPal",
        4: "Transferencia",
      };
      return map[code] || `Método #${code}`;
    },

    formatCardNumber(cardNumber) {
      if (!cardNumber) return '';
      return `•••• ${cardNumber.slice(-4)}`;
    }
  },
  mounted() {
    this.cargar();
  },
};
</script>

<style src="../css/OrdersList.css"></style>