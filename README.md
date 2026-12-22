<div align="center">

<img width="100%" src="https://capsule-render.vercel.app/api?type=waving&height=200&color=0:050608,35:17191D,70:454A52,100:9EA4AD&text=IMPORTS&fontColor=FFFFFF&fontSize=64&fontAlignY=38&desc=Site%20e%20cat%C3%A1logo%20da%20Imports%20Brasil&descAlignY=58&descSize=18" alt="IMPORTS">

<img src="img/logo.svg" width="160" alt="Logotipo IMPRTS">

### Catálogo de iPhone e Mac ligado em tempo real ao sistema da loja, com pedidos pelo WhatsApp

<p>
  <a href="https://importsbrasil.com"><img src="https://img.shields.io/badge/🌐%20Loja-importsbrasil.com-111111?style=for-the-badge" alt="Loja"></a>
  <a href="https://importsbrasil.com/assistencia"><img src="https://img.shields.io/badge/🔧%20Assist%C3%AAncia-importsbrasil.com%2Fassistencia-555555?style=for-the-badge" alt="Assistência"></a>
</p>

<p>
  <img src="https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white" alt="HTML5">
  <img src="https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white" alt="CSS3">
  <img src="https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black" alt="JavaScript">
  <img src="https://img.shields.io/badge/Supabase-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white" alt="Supabase">
  <img src="https://img.shields.io/badge/Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white" alt="Vercel">
  <img src="https://img.shields.io/badge/WhatsApp-25D366?style=for-the-badge&logo=whatsapp&logoColor=white" alt="WhatsApp">
</p>

<a href="#-sobre">Sobre</a> •
<a href="#-funcionalidades">Funcionalidades</a> •
<a href="#%EF%B8%8F-arquitetura">Arquitetura</a> •
<a href="#-como-rodar">Como rodar</a> •
<a href="HANDOFF.md">Documento de passagem</a>

</div>

---

## 📌 Sobre

Site da **IMPORTS** (Imports Brasil), loja que compra, vende e conserta iPhones, MacBooks e drones DJI. O catálogo não é cadastrado à mão: ele lê em **tempo real** o estoque do sistema da loja, um app nativo de Mac também desenvolvido por Caio. Produto cadastrado no balcão aparece no site na hora.

<!-- 📸 Coloque aqui um print da loja e da assistência: ![IMPORTS](img/og.jpg) -->

## ✨ Funcionalidades

**🛍️ Loja** (`index.html`, `produto.html`)
- Abertura animada da marca
- Catálogo agrupado por tipo, ligado ao estoque da loja
- Botão **"Tenho interesse"**: registra o interesse e envia uma ficha do produto para o WhatsApp da loja

**🔧 IMPORTS Assistência** (`assistencia.html`, `/assistencia`)
- Assistência técnica de iPhone, com tema claro e escuro
- Busca do modelo com foto oficial
- Pedido de orçamento que chega no WhatsApp já identificado como **IMPORTS ASSISTÊNCIA**

**📊 Para a loja**
- Visitas, produtos mais vistos e interessados aparecem na tela **Clientes** do app de Mac

## 🏗️ Arquitetura

```
 Macs da loja (app IMPRTS) ──REST/tempo real──►  Supabase (Postgres + Storage + Auth)
                                                    │  view "vitrine"            (chave pública, só leitura)
                                                    │  rpc site_track / site_lead (chave pública, escrita validada)
 Site importsbrasil.com ◄───────────────────────────┘
        ├─► "Tenho interesse" ─► lead + ficha (imagem) ─► WhatsApp da loja
        └─► /assistencia: "Pedir orçamento" ─► relatório em texto ─► WhatsApp da loja
 App de Mac ◄── rpc site_stats (visitas, mais vistos, interessados)
```

O site é **estático** (HTML, CSS e JS puros, sem build). A chave pública do Supabase só enxerga a vitrine e só grava por funções validadas. Funções serverless em `api/` cuidam da ficha do produto. Os testes em `tests/` verificam o contrato entre o site, o banco e o app de Mac.

## 🚀 Como rodar

```bash
python3 -m http.server 5173
```

Cada push na `main` publica sozinho na Vercel. **Antes de mexer, leia o [HANDOFF.md](HANDOFF.md)**: ele explica o sistema, o banco, o design, as ferramentas e o que mudou por último.

---

<div align="center">

### 👨‍💻 Autor

**Desenvolvido por [Caio Victor Rodrigues](https://github.com/CaioRods)** · CRdevs
<br>
Estudante de Sistemas de Informação e ADS

<a href="https://github.com/CaioRods"><img src="https://img.shields.io/badge/GitHub-CaioRods-181717?style=for-the-badge&logo=github&logoColor=white" alt="GitHub de Caio Rodrigues"></a>

<img width="100%" src="https://capsule-render.vercel.app/api?type=waving&height=100&section=footer&color=0:050608,35:17191D,70:454A52,100:9EA4AD" alt="">

</div>
