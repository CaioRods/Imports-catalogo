const NAV = [
  ["inicio", "Início", "home"],
  ["estoque", "Estoque", "stock"],
  ["cadastrar", "Cadastrar", "plus"],
  ["servicos", "Serviços", "wrench"],
  ["fiados", "Fiados", "piggy"],
  ["orcamento", "Orçamento", "quote"],
  ["vendas", "Vendas", "sales"],
  ["cadastro-clientes", "Clientes", "users", "clientes"],
  ["visitas", "Visitas do site", "globe", "visitas"],
  ["etiquetas", "Etiquetas", "label"],
  ["valores", "Valores", "prices"],
  ["ajustes", "Ajustes", "settings"],
];

const esc = value => String(value ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

export function desktopShell({ pages = [], active = "", logo = "", profile = {}, syncText = "", content = "", icon = () => "" }) {
  const allowed = new Set(pages);
  const links = NAV.filter(([id, , , permission = id]) => allowed.has(permission)).map(([id, label, glyph]) =>
    `<a class="desktop-nav-item${active === id ? " active" : ""}" href="#/${id}"${active === id ? ' aria-current="page"' : ""}>
      <span class="desktop-nav-icon">${icon(glyph)}</span><span>${label}</span></a>`).join("");
  const navLabel = esc(profile.name || "Conta");
  const role = esc(profile.role || "");

  return `<div class="desktop-shell">
    <aside class="desktop-sidebar" aria-label="Navegação principal">
      <a class="desktop-logo" href="#/inicio" aria-label="IMPRTS · início">${logo}</a>
      <nav class="desktop-nav">${links}</nav>
      <div class="desktop-sidebar-footer">
        <div class="desktop-sync"><span class="desktop-sync-dot" aria-hidden="true"></span><span>${esc(syncText)}</span></div>
        <div class="desktop-profile">${profile.avatar || ""}<span class="desktop-profile-text"><b>${navLabel}</b><small>${role}</small></span></div>
      </div>
    </aside>
    <main class="desktop-main">${content}</main>
  </div>`;
}
