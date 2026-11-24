import test from "node:test";
import assert from "node:assert/strict";
import { desktopShell } from "../sistema/oon0qbdj6w/desktop-shell.js";

const icon = name => `<svg aria-hidden="true"><title>${name}</title></svg>`;

test("desktop shell renders only the signed-in account's navigation", () => {
  const html = desktopShell({
    pages: ["servicos", "orcamento", "ajustes"],
    active: "servicos",
    logo: "<svg>IMPRTS</svg>",
    profile: { name: "Caleb", role: "Técnico", avatar: "C" },
    syncText: "Nuvem · tempo real",
    content: "<section>Serviços</section>",
    icon,
  });

  assert.match(html, /<aside class="desktop-sidebar" aria-label="Navegação principal"/);
  assert.match(html, /href="#\/servicos"[^>]*aria-current="page"/);
  assert.match(html, /href="#\/orcamento"/);
  assert.match(html, /href="#\/ajustes"/);
  assert.doesNotMatch(html, /href="#\/estoque"/);
  assert.match(html, /Nuvem · tempo real/);
});

test("desktop shell safely escapes profile text and keeps provided screen markup", () => {
  const html = desktopShell({
    pages: ["inicio"], active: "inicio", logo: "logo", icon,
    profile: { name: "<Caio>", role: "Dono", avatar: "C" },
    syncText: "online", content: "<section>Início</section>",
  });

  assert.match(html, /&lt;Caio&gt;/);
  assert.match(html, /<section>Início<\/section>/);
});

test("desktop Clientes navigation targets the directory route while Visits needs its own permission", () => {
  const html = desktopShell({ pages: ["clientes"], active: "cadastro-clientes", icon, content: "Clientes" });
  assert.match(html, /href="#\/cadastro-clientes"[^>]*aria-current="page"/);
  assert.doesNotMatch(html, /href="#\/visitas"/);
  assert.doesNotMatch(html, /href="#\/clientes"/);
});
