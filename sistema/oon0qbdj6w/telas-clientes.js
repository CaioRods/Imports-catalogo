import { S, createClient, updateClient, archiveClient, loadClientHistory, clientPhotoURL } from "./core.js?v=1795292400";
import { $, $$, esc, money, icon, toast, sheet, confirmSheet, phoneMask, fmtDateTime, osNum } from "./ui.js?v=1795292400";

let selected = null, history = null, historyOpen = false;
const business = () => S.user?.id === "caleb" ? "caleb" : "imprts";
const current = () => S.clients.filter(c => c.business === business() && !c.archived_at).sort((a,b) => a.name.localeCompare(b.name, "pt-BR"));

export function clientes() {
  const people = current();
  if (!people.some(c => c.id === selected)) selected = people[0]?.id || null;
  const client = people.find(c => c.id === selected);
  return `<div class="screen"><div class="row between" style="padding-top:6px"><div><div class="big-title">Clientes</div><div class="sub">Cadastros, serviços, compras e fiados</div></div><button class="btn metal" id="cliente-novo">${icon("plus","sm")}Adicionar cliente</button></div>
    <div class="grid2 mt clients-layout" style="align-items:start"><section><div class="section-title">Pessoas cadastradas</div><div class="list">${people.map(c=>`<button type="button" class="cell" data-cliente="${esc(c.id)}" style="text-align:left;${c.id===selected?"border-color:var(--amber)":""}"><div class="grow"><div class="t">${esc(c.name)}</div><div class="s">${esc([c.nickname,c.phone?phoneMask(c.phone):null].filter(Boolean).join(" · ")||c.instagram||"Sem dados adicionais")}</div></div>${icon("chev","sm")}</button>`).join("")||`<div class="empty">Nenhum cliente cadastrado.</div>`}</div></section>
    <section>${client?`<article class="card pad"><div class="row between"><div><div class="big-title">${esc(client.name)}</div>${client.nickname?`<div class="sub">${esc(client.nickname)}</div>`:""}</div>${client.photo_path?`<img class="client-avatar" data-client-photo="${esc(client.photo_path)}" alt="Foto de ${esc(client.name)}">`:""}</div>
      <div class="list mt"><div class="cell"><div class="grow"><div class="t">Telefone</div><div class="s">${client.phone?esc(phoneMask(client.phone)):"Não informado"}</div></div></div><div class="cell"><div class="grow"><div class="t">Instagram</div><div class="s">${client.instagram?"@"+esc(client.instagram.replace(/^@/,"")):"Não informado"}</div></div></div><div class="cell"><div class="grow"><div class="t">Cliente desde</div><div class="s">${fmtDateTime(client.created_at)}</div></div></div></div>
      <div class="row wrap mt"><button class="btn ghost" id="cliente-editar">${icon("edit","sm")}Editar</button><button class="btn danger" id="cliente-excluir">${icon("trash","sm")}Excluir</button><button class="btn metal" id="cliente-historico">${icon("clock","sm")}${historyOpen?"Ocultar histórico":"Histórico"}</button></div>
      ${historyOpen?history===null?`<div class="sub mt">Carregando histórico…</div>`:historyMarkup(history):""}</article>`:`<div class="empty">Selecione um cliente para ver os dados.</div>`}</section></div></div>`;
}
function historyMarkup(data) {
  const section=(title, rows, view)=>`<div class="section-title">${title}</div><div class="list">${rows.map(view).join("")||`<div class="sub small">Nenhum registro.</div>`}</div>`;
  return `<div class="mt">${section("Compras",data.products||[],p=>`<div class="cell"><div class="grow"><div class="t">${esc(p.name)}</div><div class="s">${fmtDateTime(p.sold_at)} · ${esc(p.payment||"")}</div></div><b class="price">${money(p.sold_price)}</b></div>`)}${section("Serviços",data.repairs||[],r=>`<div class="cell"><div class="grow"><div class="t">${esc(osNum(r.number))} · ${esc(r.device||"Serviço")}</div><div class="s">${fmtDateTime(r.created_at)} · ${esc(r.status||"")}</div></div><b class="price">${money(r.budget)}</b></div>`)}${section("Fiados",data.fiados||[],f=>`<div class="cell"><div class="grow"><div class="t">${esc(f.description)}</div><div class="s">${fmtDateTime(f.created_at)} · ${f.paid_at?`Pago em ${fmtDateTime(f.paid_at)} (${Math.max(0,Math.floor((new Date(f.paid_at)-new Date(f.created_at))/86400000))} dias)`:"Pendente"}</div></div><b class="price">${money(f.amount)}</b></div>`)}</div>`;
}
export function clientesBind(root, rerender) {
  $$('[data-client-photo]',root).forEach(async img=>{try{const url=await clientPhotoURL(img.dataset.clientPhoto);if(url)img.src=url;else img.remove()}catch{img.remove()}});
  root.addEventListener("click", async e=>{
    const pick=e.target.closest("[data-cliente]"); if(pick){selected=pick.dataset.cliente;history=null;historyOpen=false;rerender();return}
    if(e.target.closest("#cliente-novo")){await editClient(null,rerender);return}
    const client=current().find(c=>c.id===selected); if(!client)return;
    if(e.target.closest("#cliente-editar")){await editClient(client,rerender);return}
    if(e.target.closest("#cliente-excluir")){if(await confirmSheet("Excluir este cliente?","O cadastro será arquivado. Serviços, compras e fiados antigos permanecem no histórico.","Excluir",true)){try{await archiveClient(client.id);selected=null;history=null;rerender()}catch{toast("Não foi possível excluir",true)}}return}
    if(e.target.closest("#cliente-historico")){if(historyOpen){historyOpen=false;history=null;rerender();return}historyOpen=true;history=null;rerender();try{history=await loadClientHistory(client)}catch{history=[];toast("Não foi possível carregar o histórico",true)}rerender()}
  });
}
async function editClient(client,rerender) {
  const {el,close}=sheet(`<h2>${client?"Editar cliente":"Novo cliente"}</h2><div class="form"><label class="field"><span>Nome *</span><input class="input" id="c-name" value="${esc(client?.name||"")}"></label><label class="field"><span>Apelido (opcional)</span><input class="input" id="c-nickname" value="${esc(client?.nickname||"")}"></label><label class="field"><span>Telefone (opcional)</span><input class="input" id="c-phone" type="tel" value="${esc(client?.phone?phoneMask(client.phone):"")}"></label><label class="field"><span>Instagram (opcional)</span><input class="input" id="c-instagram" value="${esc(client?.instagram||"")}"></label><label class="field"><span>Foto (opcional)</span><input class="input" id="c-photo" type="file" accept="image/jpeg,image/png,image/webp"></label><div class="actions"><button class="btn metal" id="c-save">Salvar</button><button class="btn ghost" id="c-cancel">Cancelar</button></div></div>`);
  $("#c-phone",el).oninput=e=>e.target.value=phoneMask(e.target.value);$("#c-cancel",el).onclick=close;
  $("#c-save",el).onclick=async()=>{const name=$("#c-name",el).value.trim();if(!name)return toast("Informe o nome do cliente",true);const photo=$("#c-photo",el).files[0]||null;const fields={name,nickname:$("#c-nickname",el).value,phone:$("#c-phone",el).value,instagram:$("#c-instagram",el).value,photo,business:business()};const button=$("#c-save",el);button.disabled=true;try{const saved=client?await updateClient(client.id,fields):await createClient(fields);selected=saved?.id||selected;history=null;historyOpen=false;close();rerender()}catch(error){toast(error.message||"Não foi possível salvar",true)}finally{button.disabled=false}};
}
