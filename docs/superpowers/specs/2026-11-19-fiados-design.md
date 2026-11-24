# Fiados no sistema IMPRTS

**Data:** 19 de novembro de 2026  
**Estado:** desenho aprovado para Fiados e sincronização com o Mac; requisito adicional de paridade visual no PC incorporado; aprovado para implementação local; sem publicação nem alteração remota no banco.

## Objetivo

Adicionar ao sistema web interno da IMPORTS uma área para registrar valores pendentes de clientes, associá-los opcionalmente a ordens de serviço e marcar pagamentos. Preservar o desenho, a navegação e o armazenamento sincronizado já usados pelo sistema.

## Fluxos

### Criar um fiado pela tela Fiados

1. A pessoa abre **Fiados** pelo menu do sistema.
2. A lista inicial mostra somente registros pendentes, com pessoa, descrição, valor, serviço associado (quando houver) e data.
3. **Adicionar fiado** abre o formulário compartilhado de cadastro. Campos: nome obrigatório; apelido, telefone, Instagram e foto opcionais; descrição e valor obrigatórios; ordem de serviço opcional.
4. As ordens existentes podem ser selecionadas, inclusive as concluídas ou ainda em andamento. Associar uma ordem preenche/referencia os dados dela, sem remover a descrição ou o valor editáveis do fiado.
5. Salvar cria um registro pendente.

### Criar um fiado a partir de uma ordem nova

1. No formulário de nova ordem, **Fiado** abre o mesmo formulário de pessoa/fiado.
2. O registro do fiado fica associado à ordem que está sendo criada, sem pedir uma segunda seleção de ordem.
3. O vínculo só é persistido depois de a ordem e o fiado terem sido salvos. Se a gravação falhar, a interface informa o problema e não deixa um fiado órfão ser apresentado como vinculado.
4. O formulário aceita descrição e valor próprios; a descrição e o valor do serviço continuam visíveis como referência, mas não substituem silenciosamente o valor informado no fiado.

### Dar baixa e consultar histórico

- A ação **Marcar como pago** solicita confirmação, grava estado pago e data da baixa, e remove o item da lista pendente.
- A tela de histórico não é aberta nem renderizada junto com as pendências; a consulta/lista completa de pagos ocorre quando a pessoa toca em **Histórico**. A sincronização pode atualizar o estado de pagamento dos registros já conhecidos para removê-los da lista pendente.
- O histórico apresenta os mesmos dados do registro e a data de pagamento. Não há exclusão física.

## Navegação e interface

- Adicionar a rota/tela `fiados`, acessível no menu **Mais** para perfis que podem acessar serviços; ela não abre o histórico automaticamente.
- Em telas de PC, o sistema web (`sistema/oon0qbdj6w`) adota a mesma linguagem visual e estrutura de navegação do app nativo do Mac: sidebar escura, hierarquia de título/subtítulo/ações, densidade, superfícies, tipografia, ícones e estados dos controles coerentes com o sistema nativo. A adaptação é responsiva e traduz o padrão AppKit para web; não altera rotas nem comportamento de dados.
- Em telas mobile, manter o design e a navegação web atuais sem mudanças visuais causadas pela versão desktop.
- O formulário compartilhado abre em uma folha/modal no padrão existente, para que a mesma interação seja usada na tela Fiados e na criação de ordem.
- Usar o ícone de porquinho/cofrinho como SVG de traço fino no vocabulário de ícones existente; sem emoji ou estilo cartunesco.
- Preservar paleta escura, componentes, espaçamento e tipografia atuais. Adicionar transições breves ao abrir/fechar modal, trocar entre pendências/histórico e revelar feedback das ações; estados hover/focus perceptíveis em cartões e botões. Respeitar `prefers-reduced-motion` e manter o uso adequado em telas touch.
- Estados vazios devem indicar a próxima ação: cadastrar um fiado ou, no histórico, informar que ainda não há pagamentos registrados.

### App nativo do Mac

- Adicionar **Fiados** como uma nova página na barra lateral nativa, com o mesmo ícone de porquinho em traço fino. Mostrar a Rafael, Funcionário e Caleb, respeitando a separação de registros da loja e os registros `business=caleb` já usada em Serviços.
- Reproduzir os fluxos de pendências, histórico aberto sob demanda, cadastro/edição compartilhado e baixa como pago usando os componentes AppKit/tema atuais.
- Incluir o botão **Fiado** no formulário nativo de nova ordem. Ele abre o cadastro compartilhado; ao salvar a ordem, registra o vínculo. Se o fiado falhar depois de a ordem ter sido salva, oferecer retomar o cadastro vinculado sem apagar a ordem.
- O macOS usa animações breves de entrada/feedback e estados hover compatíveis com a sidebar e controles existentes. Respeitar a preferência do sistema por reduzir movimento.

## Modelo e persistência

Adicionar tabela `public.fiados` em uma migração SQL idempotente do projeto. Um registro representa uma dívida, com identificador, nome, apelido, telefone, Instagram, caminho da foto, descrição, valor em BRL, `repair_id` opcional, `business` (`imprts` ou `caleb`), estado pendente/pago, timestamps de criação/atualização/baixa e identificador do criador.

- O valor é numérico não negativo e descrição não vazia. Nome é obrigatório. `repair_id` referencia `public.repairs` e aceita nulo.
- A baixa é uma mudança de estado; registros não são apagados no fluxo normal.
- Ativar RLS e limitar leitura/escrita às contas de loja via `public.eh_loja()`, conforme as regras do `banco-completo.sql`.
- A foto é opcional e guardada no Supabase Storage em bucket privado dedicado, com políticas de leitura/escrita autenticadas para contas da loja. O registro guarda somente o caminho; a UI usa URL assinada/autorizada, sem exposição pública.
- O frontend web carrega os registros Fiados junto da sincronização inicial e periódica existente e atualiza o estado local após mutações. A tabela nova usa `updated_at` para sincronização incremental.
- O app nativo adiciona modelo Codable e persistência local/offline seguindo `Store`, com fila de envios e cursor remoto seguindo `SyncEngine`. Pull/push deve ocorrer no ciclo já usado por produtos e ordens, sem tornar colunas novas obrigatórias em `repairs` e sem alterar os campos existentes.
- A migração é aditiva: clientes antigos continuam operando normalmente; tabela e políticas novas não mudam permissões nem respostas de `products`/`repairs`. A função SQL será preparada no repositório, mas aplicada manualmente no Supabase antes da versão do app que depende dela.
- Atualizar o service worker/cache-busting necessário para todos os módulos que mudarem.

## Permissões

Mostrar Fiados a Rafael, Funcionário e Caleb. A separação atual de ordens `business=caleb` continua aplicada na seleção e nas telas: o Caleb só pode associar ordens que já pode ver. Todos os registros seguem a proteção RLS de conta da loja. `business` é herdado da ordem associada quando houver; sem ordem, usa `caleb` quando criado pelo Caleb e `imprts` nos demais casos. A visão web/nativa do Caleb mostra somente `business=caleb`; os demais perfis mostram somente `business=imprts`. Essa separação também se aplica ao detalhe e à edição, não só aos filtros da lista.

## Limites e falhas

- Se a seleção de ordem estiver indisponível, é possível salvar como fiado sem vínculo e associar depois pela edição do fiado.
- Erros de upload, leitura ou gravação são apresentados e não são tratados como sucesso. Upload de foto pode ser pulado/removido sem impedir o cadastro.
- Para criação conjunta com nova ordem, se a ordem salvar e a criação do fiado falhar, deixar a ordem preservada, informar claramente e oferecer retomar o cadastro do fiado ligado à ordem existente. Evitar apagar a ordem já criada.
- Nenhuma alteração será publicada automaticamente. A migração SQL será entregue para aplicação manual no Supabase, pois o acesso deste projeto não possui credencial de administração do banco.

## Verificação de aceite

- Criar fiado com só os campos obrigatórios; também testar opcionais e foto.
- Associar fiado manual a uma ordem aberta e a uma ordem concluída.
- Criar nova ordem com o botão Fiado e confirmar o vínculo ao salvar.
- Editar vínculo/descrição/valor, marcar como pago e confirmar remoção das pendências.
- Confirmar que o histórico só consulta/aparece após tocar em **Histórico**, com data de baixa.
- Conferir sincronização entre sessões, políticas RLS, responsividade mobile, estados hover/focus e redução de movimento.
- Confirmar sincronização cruzada web ↔ Mac, incluindo funcionamento offline e reenvio de alterações pendentes após reconexão; abrir uma versão antiga do app não pode interromper a sincronização já existente.
- Comparar telas web no PC com as telas correspondentes do Mac (sidebar, cabeçalho, conteúdo e controles) e confirmar paridade da linguagem visual; comparar mobile antes/depois para confirmar que a navegação e aparência atuais foram preservadas.

## Arquivos previstos

- `sistema/oon0qbdj6w/core.js`: estado, consulta/sincronização, mutações Fiados e upload da foto.
- `sistema/oon0qbdj6w/app.js`: rota, permissão e entrada do menu.
- `sistema/oon0qbdj6w/ui.js`: ícone do porquinho.
- Novo `sistema/oon0qbdj6w/telas-fiados.js`: listas, detalhe/formulário e interações.
- `sistema/oon0qbdj6w/telas-servicos.js`: ação Fiado na criação de ordem e finalização do vínculo.
- `sistema/oon0qbdj6w/app.css`: estilos responsivos, hover/focus e animações reduzíveis.
- `sistema/oon0qbdj6w/index.html`, `app.js` e componentes CSS de navegação/telas: estrutura desktop responsiva alinhada ao shell do Mac, com o layout mobile atual preservado.
- `Sources/Data/Models.swift` e `Sources/Data/Store.swift`: modelo e estado persistido/offline de fiados.
- `Sources/Data/SyncEngine.swift`: pull/push/cursor para sincronização bidirecional da tabela.
- `Sources/Screens/Shell.swift` e nova página AppKit `Sources/Screens/FiadosPage.swift`: página na sidebar e fluxos nativos.
- `Sources/Screens/RepairsPage.swift`: botão Fiado e vínculo na criação de OS.
- `Sources/Theme/Icons.swift`: ícone nativo do porquinho.
- Novo SQL em `supabase/`: tabela, índice, RLS e bucket/políticas de foto.
- `sistema/oon0qbdj6w/sw.js` e versões `?v=` relevantes: invalidação dos recursos alterados.
