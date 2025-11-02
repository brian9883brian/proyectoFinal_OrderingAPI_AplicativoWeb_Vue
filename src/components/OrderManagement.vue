<!-- src/components/OrderManagement.vue -->
<template>
  <div class="main-container">
    <!-- Sidebar -->
    <aside class="sidebar" :class="{ collapsed: isSidebarCollapsed }">
      <div class="sidebar-header">
        <h3 v-if="!isSidebarCollapsed">Menú</h3>
        <button @click="toggleSidebar" class="sidebar-toggle">
          {{ isSidebarCollapsed ? '☰' : '✕' }}
        </button>
      </div>

<div class="user-section">
  <div class="username" v-if="!isSidebarCollapsed">
    <strong>Bienvenido: </strong> {{ currentUser }}
  </div>
</div>



      <nav class="sidebar-nav">
        <button
          @click="activeTab = 'orders'"
          :class="['nav-item', { active: activeTab === 'orders' }]"
        >
          <span class="nav-icon">📦</span>
          <span class="nav-text">Órdenes</span>
        </button>

        <button
          @click="activeTab = 'add'"
          :class="['nav-item', { active: activeTab === 'add' }]"
        >
          <span class="nav-icon">➕</span>
          <span class="nav-text">Agregar</span>
        </button>

        <button
          @click="activeTab = 'search'"
          :class="['nav-item', { active: activeTab === 'search' }]"
        >
          <span class="nav-icon">🔍</span>
          <span class="nav-text">Buscar</span>
        </button>
      </nav>
    </aside>

    <!-- Main Content -->
    <main class="main-content">
      <div class="content-header">
        <h1>{{ getPageTitle }}</h1>
        <div class="header-actions">
          <button @click="toggleTheme" class="theme-toggle">
            <span>{{ themeIcon }}</span> {{ themeText }}
          </button>
          <button @click="logout" class="logout-btn">Cerrar Sesión</button>
        </div>
      </div>

      <div class="content">
        <!-- 📦 LISTA DE ÓRDENES -->
        <OrdersList
          v-if="activeTab === 'orders'"
          :api-url="apiUrl"
          @editar-orden="editarOrden"
        />

        <!-- 📝 FORMULARIO DE AGREGAR / EDITAR -->
        <OrderForm
          v-if="activeTab === 'add'"
          ref="orderForm"
          :api-url="apiUrl"
          :current-user="currentUser"
          @orden-guardada="ordenGuardada"
        />

        <!-- 🔍 BÚSQUEDA POR USERNAME -->
        <OrderSearch
          v-if="activeTab === 'search'"
          :api-url="apiUrl"
        />
      </div>
    </main>
  </div>
</template>

<script>
import OrdersList from "./OrdersList.vue";
import OrderForm from "./OrderForm.vue";
import OrderSearch from "./OrderSearch.vue";

export default {
  name: "OrderManagement",
  components: { OrdersList, OrderForm, OrderSearch },
  data() {
    return {
      currentUser: "Cargando...",
      apiUrl: "http://localhost:5000/api/v1/Order",
      authUrl: "http://localhost:8080/api/Auth/by-username",
      activeTab: "orders",
      isDarkMode: false,
      isSidebarCollapsed: false
    };
  },
  computed: {
    themeIcon() {
      return this.isDarkMode ? '☀️' : '🌙';
    },
    themeText() {
      return this.isDarkMode ? 'Modo Claro' : 'Modo Oscuro';
    },
    getPageTitle() {
      const titles = {
        'orders': 'Gestión de Órdenes',
        'add': this.$refs.orderForm?.editMode ? 'Editar Orden' : 'Agregar Nueva Orden',
        'search': 'Buscar Órdenes'
      };
      return titles[this.activeTab] || 'Gestión de Órdenes';
    }
  },
  methods: {
    logout() {
      localStorage.removeItem("authToken");
      localStorage.removeItem("userName");
      localStorage.removeItem("theme");
      this.$emit("logout");
    },

    toggleTheme() {
      this.isDarkMode = !this.isDarkMode;
      const newTheme = this.isDarkMode ? 'dark' : 'light';
      
      document.documentElement.setAttribute('data-theme', newTheme);
      localStorage.setItem('theme', newTheme);
    },

    toggleSidebar() {
      this.isSidebarCollapsed = !this.isSidebarCollapsed;
    },

    loadTheme() {
      const savedTheme = localStorage.getItem('theme') || 'light';
      this.isDarkMode = savedTheme === 'dark';
      document.documentElement.setAttribute('data-theme', savedTheme);
    },

    async obtenerUsuario() {
      try {
        const userName = localStorage.getItem("userName");
        const token = localStorage.getItem("authToken");
        if (!userName || !token) {
          this.currentUser = "Usuario no identificado";
          return;
        }
        const response = await fetch(`${this.authUrl}?username=${encodeURIComponent(userName)}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (response.ok) {
          const data = await response.json();
          this.currentUser = data.userName;
        } else {
          this.currentUser = userName;
        }
      } catch {
        this.currentUser = localStorage.getItem("userName") || "Error de conexión";
      }
    },

    editarOrden(order) {
      this.activeTab = "add";
      this.$nextTick(() => {
        if (this.$refs.orderForm) {
          this.$refs.orderForm.cargarParaEdicion(order);
        }
      });
    },

    ordenGuardada() {
      this.activeTab = "orders";
    },
  },
  mounted() {
    this.loadTheme();
    this.obtenerUsuario();
  },
};
</script>

<style src="../css/OrderManagementView.css"></style>