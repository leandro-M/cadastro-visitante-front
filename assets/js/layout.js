/**
 * layout.js
 * Renderiza a barra lateral + topo comuns às páginas internas
 * e cuida do estado ativo / logout / menu mobile.
 *
 * Uso: <div id="app-shell" data-page="dashboard"></div>
 * e coloque o conteúdo da página dentro de <main id="page-content">.
 */
(function () {
  "use strict";

  const NAV = [
    { key: "dashboard", label: "Dashboard", href: "dashboard.html", icon: "grid" },
    { key: "visitantes", label: "Visitantes", href: "visitantes.html", icon: "users" },
    { key: "novo", label: "Novo visitante", href: "novo-visitante.html", icon: "plus" },
  ];

  const ICONS = {
    grid: '<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z"/>',
    users:
      '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
    plus: '<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>',
    logout:
      '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>',
    menu: '<line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/>',
    shield:
      '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
  };

  function svg(name, extra) {
    return `<svg class="${extra || "h-5 w-5"}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICONS[name] || ""}</svg>`;
  }

  function render() {
    const shell = document.getElementById("app-shell");
    if (!shell) return;
    const page = shell.getAttribute("data-page");
    const user = window.CV.Auth.current() || { name: "Usuário", email: "" };

    const links = NAV.map((item) => {
      const active = item.key === page;
      return `
        <a href="${item.href}"
           class="group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition
                  ${active
                    ? "bg-brand-600 text-white shadow-sm shadow-brand-600/30"
                    : "text-slate-300 hover:bg-white/5 hover:text-white"}">
          <span class="${active ? "text-white" : "text-slate-400 group-hover:text-white"}">${svg(item.icon)}</span>
          ${item.label}
        </a>`;
    }).join("");

    const brand = `
      <div class="flex items-center gap-2.5 px-2 py-1">
        <span class="grid h-9 w-9 place-items-center rounded-xl bg-brand-600 text-white">${svg("shield")}</span>
        <div class="leading-tight">
          <p class="text-sm font-semibold text-white">Portaria</p>
          <p class="text-xs text-slate-400">Controle de visitantes</p>
        </div>
      </div>`;

    const sidebarInner = `
      ${brand}
      <nav class="mt-6 flex flex-1 flex-col gap-1">${links}</nav>
      <div class="mt-auto border-t border-white/10 pt-4">
        <div class="flex items-center gap-3 px-2">
          <span class="grid h-9 w-9 place-items-center rounded-full bg-white/10 text-sm font-semibold text-white">
            ${window.CV.Util.initials(user.name)}
          </span>
          <div class="min-w-0 flex-1 leading-tight">
            <p class="truncate text-sm font-medium text-white">${user.name}</p>
            <p class="truncate text-xs text-slate-400">${user.email}</p>
          </div>
        </div>
        <button id="logout-btn"
          class="mt-3 flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-white/5 hover:text-white">
          ${svg("logout")} Sair
        </button>
      </div>`;

    shell.innerHTML = `
      <!-- Sidebar desktop -->
      <aside class="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col bg-slate-900 p-4 lg:flex">
        ${sidebarInner}
      </aside>

      <!-- Overlay + drawer mobile -->
      <div id="mobile-overlay" class="fixed inset-0 z-40 hidden bg-slate-900/60 backdrop-blur-sm lg:hidden"></div>
      <aside id="mobile-drawer"
        class="fixed inset-y-0 left-0 z-50 flex w-64 -translate-x-full flex-col bg-slate-900 p-4 transition-transform duration-200 lg:hidden">
        ${sidebarInner}
      </aside>

      <!-- Topbar mobile -->
      <header class="sticky top-0 z-30 flex items-center gap-3 border-b border-slate-200 bg-white/80 px-4 py-3 backdrop-blur lg:hidden">
        <button id="menu-btn" class="rounded-lg p-2 text-slate-600 hover:bg-slate-100">${svg("menu")}</button>
        <span class="grid h-8 w-8 place-items-center rounded-lg bg-brand-600 text-white">${svg("shield", "h-4 w-4")}</span>
        <span class="font-semibold text-slate-800">Portaria</span>
      </header>`;

    // Interações
    const drawer = document.getElementById("mobile-drawer");
    const overlay = document.getElementById("mobile-overlay");
    const open = () => {
      overlay.classList.remove("hidden");
      drawer.classList.remove("-translate-x-full");
    };
    const close = () => {
      overlay.classList.add("hidden");
      drawer.classList.add("-translate-x-full");
    };
    document.getElementById("menu-btn")?.addEventListener("click", open);
    overlay.addEventListener("click", close);

    document.querySelectorAll("#logout-btn").forEach((btn) =>
      btn.addEventListener("click", () => {
        window.CV.Auth.logout();
        window.location.replace("index.html");
      })
    );
  }

  document.addEventListener("DOMContentLoaded", render);
})();
