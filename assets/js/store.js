/**
 * store.js
 * Camada de dados mock persistida em localStorage.
 * Simula autenticação e o CRUD de visitantes sem backend.
 */
(function (global) {
  "use strict";

  const KEYS = {
    AUTH: "cv_auth",
    VISITORS: "cv_visitors",
  };

  // Usuário mock aceito na tela de login.
  const MOCK_USER = {
    email: "admin@portaria.com",
    password: "123456",
    name: "Administrador",
  };

  function read(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function write(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  /* ------------------------- Autenticação (mock) ------------------------- */

  const Auth = {
    login(email, password) {
      const ok =
        email.trim().toLowerCase() === MOCK_USER.email &&
        password === MOCK_USER.password;
      if (!ok) return { ok: false, error: "E-mail ou senha inválidos." };
      const session = {
        email: MOCK_USER.email,
        name: MOCK_USER.name,
        loggedAt: new Date().toISOString(),
      };
      write(KEYS.AUTH, session);
      return { ok: true, session };
    },
    logout() {
      localStorage.removeItem(KEYS.AUTH);
    },
    current() {
      return read(KEYS.AUTH, null);
    },
    isAuthenticated() {
      return !!read(KEYS.AUTH, null);
    },
    // Redireciona para o login caso não haja sessão. Usar no topo das páginas internas.
    requireAuth() {
      if (!this.isAuthenticated()) {
        window.location.replace("index.html");
        return false;
      }
      return true;
    },
    hint() {
      return { email: MOCK_USER.email, password: MOCK_USER.password };
    },
  };

  /* --------------------------- Visitantes CRUD --------------------------- */

  const SEED = [
    {
      id: "seed-1",
      nome: "Mariana Alves de Souza",
      rg: "34.567.890-1",
      cpf: "123.456.789-00",
      status: "aprovado",
      antecedentes: { name: "antecedentes.pdf" },
      foto: null,
      vinculoTipo: "casamento",
      vinculo: { name: "certidao-casamento.pdf" },
      endereco: { name: "conta-luz.pdf" },
      criadoEm: "2026-06-28T13:20:00.000Z",
    },
    {
      id: "seed-2",
      nome: "Carlos Henrique Lima",
      rg: "22.113.445-6",
      cpf: "987.654.321-00",
      status: "pendente",
      antecedentes: null,
      foto: null,
      vinculoTipo: "uniao_estavel",
      vinculo: { name: "declaracao-uniao.pdf" },
      endereco: { name: "fatura.pdf" },
      criadoEm: "2026-07-01T09:05:00.000Z",
    },
    {
      id: "seed-3",
      nome: "Beatriz Nascimento Rocha",
      rg: "11.998.776-5",
      cpf: "456.123.789-00",
      status: "recusado",
      antecedentes: { name: "antecedentes.pdf" },
      foto: null,
      vinculoTipo: "nascimento",
      vinculo: { name: "certidao-nascimento.pdf" },
      endereco: { name: "iptu.pdf" },
      criadoEm: "2026-07-02T16:45:00.000Z",
    },
  ];

  function ensureSeed() {
    const existing = read(KEYS.VISITORS, null);
    if (existing === null) write(KEYS.VISITORS, SEED);
  }

  function uid() {
    return "v-" + Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
  }

  const Visitors = {
    all() {
      ensureSeed();
      return read(KEYS.VISITORS, []);
    },
    get(id) {
      return this.all().find((v) => v.id === id) || null;
    },
    add(data) {
      const list = this.all();
      const record = {
        id: uid(),
        status: "pendente",
        criadoEm: new Date().toISOString(),
        ...data,
      };
      list.unshift(record);
      write(KEYS.VISITORS, list);
      return record;
    },
    remove(id) {
      const list = this.all().filter((v) => v.id !== id);
      write(KEYS.VISITORS, list);
    },
    setStatus(id, status) {
      const list = this.all().map((v) =>
        v.id === id ? { ...v, status } : v
      );
      write(KEYS.VISITORS, list);
    },
    stats() {
      const list = this.all();
      return {
        total: list.length,
        aprovado: list.filter((v) => v.status === "aprovado").length,
        pendente: list.filter((v) => v.status === "pendente").length,
        recusado: list.filter((v) => v.status === "recusado").length,
      };
    },
  };

  /* ------------------------------ Utilidades ----------------------------- */

  const VINCULO_LABELS = {
    uniao_estavel: "União estável",
    casamento: "Casamento",
    nascimento: "Nascimento",
  };

  const STATUS_LABELS = {
    aprovado: "Aprovado",
    pendente: "Pendente",
    recusado: "Recusado",
  };

  const Util = {
    vinculoLabel: (k) => VINCULO_LABELS[k] || "—",
    statusLabel: (k) => STATUS_LABELS[k] || "—",
    formatDate(iso) {
      if (!iso) return "—";
      const d = new Date(iso);
      return d.toLocaleDateString("pt-BR", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      });
    },
    initials(nome) {
      if (!nome) return "?";
      const parts = nome.trim().split(/\s+/);
      const first = parts[0]?.[0] || "";
      const last = parts.length > 1 ? parts[parts.length - 1][0] : "";
      return (first + last).toUpperCase();
    },
    // Máscaras simples
    maskCPF(v) {
      return v
        .replace(/\D/g, "")
        .slice(0, 11)
        .replace(/(\d{3})(\d)/, "$1.$2")
        .replace(/(\d{3})(\d)/, "$1.$2")
        .replace(/(\d{3})(\d{1,2})$/, "$1-$2");
    },
    maskRG(v) {
      return v
        .replace(/[^\dxX]/g, "")
        .slice(0, 9)
        .replace(/(\d{2})(\d)/, "$1.$2")
        .replace(/(\d{3})(\d)/, "$1.$2")
        .replace(/(\d{3})([\dxX])$/, "$1-$2");
    },
  };

  global.CV = { Auth, Visitors, Util, KEYS };
})(window);
