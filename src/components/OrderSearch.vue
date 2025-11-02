<template>
  <div class="tab-content order-search-view">
    <h2>Buscar Órdenes por Username</h2>

    <div class="search-box">
      <input
        v-model.trim="username"
        placeholder="Ingresa el username"
        @keyup.enter="buscar"
      />
      <button @click="buscar" class="search-btn">Buscar</button>
    </div>

    <div v-if="loading" class="loading">Buscando órdenes...</div>

    <div v-else-if="results.length > 0" class="orders-list">
      <div
        v-for="order in results"
        :key="order.id"
        class="order-card"
      >
        <div class="order-header">
          <h3>Orden #{{ order.id }} - {{ order.userName }}</h3>
        </div>

        <div class="order-details">
          <p><strong>Cliente:</strong> {{ order.firstName }} {{ order.lastName }}</p>
          <p><strong>Email:</strong> {{ order.emailAddress }}</p>
          <p><strong>Total:</strong> ${{ order.totalPrice.toFixed(2) }}</p>
          <p><strong>Dirección:</strong> {{ order.addressLine }}</p>
          <p><strong>País:</strong> {{ order.country }}</p>
          <p><strong>Estado:</strong> {{ order.state }}</p>
          <p><strong>Código Postal:</strong> {{ order.zipCode }}</p>
          <p><strong>Nombre en Tarjeta:</strong> {{ order.cardName }}</p>
          <p><strong>Número de Tarjeta:</strong> {{ order.cardNumber }}</p>
          <p><strong>Expiración:</strong> {{ order.expiration }}</p>
          <p><strong>CVV:</strong> {{ order.cvv }}</p>
          <p><strong>Método de Pago:</strong> {{ metodoPago(order.payMentMethod) }}</p>
        </div>
      </div>
    </div>

    <div v-else-if="attempted" class="no-results">
      No se encontraron órdenes para el usuario <strong>{{ username }}</strong>
    </div>
  </div>
</template>

<script>
import axios from "axios";

export default {
  name: "OrderSearch",
  props: ["apiUrl"],
  data() {
    return {
      username: "",
      results: [],
      attempted: false,
      loading: false,
    };
  },
  methods: {
    async buscar() {
      if (!this.username.trim()) {
        alert("Por favor, ingresa un username");
        return;
      }

      this.loading = true;
      this.attempted = true;

      try {
        const res = await axios.get(`${this.apiUrl}/${this.username}`, {
          headers: {
            "accept": "application/json",
            Authorization: `Bearer ${localStorage.getItem("authToken") || ""}`,
          },
        });

        // Normaliza si la API devuelve objeto o arreglo
        this.results = Array.isArray(res.data) ? res.data : [res.data];
      } catch (error) {
        console.error("Error al buscar órdenes:", error);
        this.results = [];
      } finally {
        this.loading = false;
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
  },
};
</script>

<style src="../css/OrderSearch.css"></style>
