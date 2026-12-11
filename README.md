# ☕ Café do Garotinho — Cardápio Virtual

Sistema de cardápio virtual desenvolvido para facilitar o atendimento e o gerenciamento de pedidos de uma cafeteria. O projeto permite que clientes acessem o cardápio por meio de QR Codes e realizem pedidos, enquanto a equipe gerencia produtos, pedidos, pagamentos e o caixa do dia.

## 📌 Sobre o projeto

O Café do Garotinho foi desenvolvido como projeto acadêmico do curso de Ciência da Computação, com o objetivo de aplicar conceitos de desenvolvimento Backend, integração com banco de dados, organização em camadas e comunicação entre Frontend e Backend.

A aplicação é dividida em duas partes independentes:

- **API (Flask):** regras de negócio, autenticação e acesso ao banco de dados. Todas as rotas ficam sob o prefixo `/api` e respondem em JSON.
- **Interface (React):** cardápio público e painel da equipe, que consomem a API.

## 🚀 Funcionalidades

### Cardápio virtual
- Acesso ao cardápio por meio de QR Codes das mesas.
- Exibição dos produtos disponíveis, organizados por categorias.
- Identificação automática do número da mesa pelo QR Code.
- Carrinho com ajuste de quantidades e cálculo do total.
- Envio do pedido com nome do cliente, mesa e telefone opcional.

### Gerenciamento de produtos
- Cadastro de produtos com nome, preço, categoria e disponibilidade.
- Edição de preço e ativação/desativação de produtos.
- Acesso restrito a administradores.

### Gerenciamento de pedidos
- Inclusão de vários produtos em um mesmo pedido.
- Cálculo automático do valor total pelo Backend.
- Consulta e filtragem de pedidos por status.
- Atualização automática do painel a cada 30 segundos.

### Controle de status

Os pedidos seguem um fluxo definido de atualização:

- **Pendente:** pedido recebido.
- **Em preparo:** pedido em preparação.
- **Pronto:** pedido pronto para entrega.
- **Finalizado:** pedido concluído.
- **Cancelado:** pedido cancelado.

O sistema impede transições inválidas entre os status. Além disso, cada perfil só pode aplicar determinados status (veja a tabela de permissões).

### Pagamentos
- Registro de pagamentos por Pix, Dinheiro ou Cartão.
- Registro do valor e da data do pagamento.
- Impedimento de pagamentos duplicados.
- Exibição da situação do pagamento no painel.
- Registro restrito aos perfis ADMIN e CAIXA.

**Observação:** o sistema registra os pagamentos realizados pela equipe. Não possui integração automática com instituições financeiras ou processamento de pagamentos online.

### Caixa
Módulo de apuração financeira, disponível para os perfis ADMIN e CAIXA. Para o dia selecionado, exibe:

- Total apurado e quantidade de pagamentos.
- Total por método de pagamento (Pix, Dinheiro e Cartão).
- Ticket médio.
- Valor a receber (pedidos ainda sem pagamento registrado).
- Quantidade de pedidos cancelados.
- Lista dos pagamentos do dia.
- Gráfico com os totais dos últimos 7 dias.

O dia do caixa é calculado no horário de Brasília (UTC-3).

### Arquivamento de pedidos
- Permite retirar pedidos do painel.
- Exige que o pedido esteja Cancelado, ou Finalizado com pagamento registrado.
- Mantém os pedidos arquivados no banco de dados.
- Oculta pedidos arquivados da listagem normal do painel.

### Autenticação e controle de acesso
- Autenticação por sessão, gerenciada exclusivamente pelo **Flask-Login**.
- Login e logout de usuários.
- Senhas armazenadas com hash.
- Quatro perfis de acesso: ADMIN, CAIXA, COZINHA e ATENDENTE.
- Proteção das rotas da API por perfil (resposta 401 para usuário não autenticado e 403 para perfil sem permissão).
- Usuários desativados perdem o acesso imediatamente.
- Gerenciamento de usuários por administradores (criar, alterar perfil, ativar e desativar).

### Perfis e permissões

| Perfil | Ver pedidos | Status que pode aplicar | Pagamento e arquivamento | Caixa | Produtos e usuários |
|---|---|---|---|---|---|
| ADMIN | Sim | Todos | Sim | Sim | Sim |
| CAIXA | Sim | Finalizado, Cancelado | Sim | Sim | Não |
| COZINHA | Sim | Em preparo, Pronto | Não | Não | Não |
| ATENDENTE | Sim | Finalizado, Cancelado | Não | Não | Não |

## 🛠️ Tecnologias utilizadas

### Backend
- Python
- Flask
- Flask-Login
- Flask-SQLAlchemy
- Flask-Migrate
- SQLAlchemy
- PostgreSQL
- Python-Dotenv

### Frontend
- React 18
- React Router
- Vite
- CSS3
- Fetch API
- Async/Await

### Outras bibliotecas
- QRCode
- Pillow
- Werkzeug

## 🔌 Principais rotas da API

Todas as rotas começam com `/api`.

| Método | Rota | Acesso |
|---|---|---|
| POST | `/login` | Público |
| POST | `/logout` | Usuário logado |
| GET | `/me` | Usuário logado |
| GET | `/produtos` | Público |
| POST, PATCH | `/produtos` e `/produtos/<id>` | ADMIN |
| POST | `/pedidos` | Público |
| GET | `/pedidos` | Equipe |
| PATCH | `/pedidos/<id>/status` | Equipe (status limitado por perfil) |
| POST | `/pedidos/<id>/pagamento` | ADMIN, CAIXA |
| PATCH | `/pedidos/<id>/arquivar` | ADMIN, CAIXA |
| GET | `/caixa/resumo?data=AAAA-MM-DD` | ADMIN, CAIXA |
| GET | `/qr-codes` | Equipe |
| GET, POST, PATCH | `/usuarios` e `/usuarios/<id>` | ADMIN |

## 🔐 Segurança

O projeto utiliza alguns mecanismos para proteger os dados e controlar o acesso:

- Senhas armazenadas utilizando hash.
- Autenticação por sessão com Flask-Login e cookie `HttpOnly` com `SameSite=Lax`.
- Chave secreta configurada por variável de ambiente.
- Arquivo `.env` excluído do versionamento.
- Controle de acesso baseado em perfis, aplicado no Backend em cada rota sensível.
- Validações no Backend para impedir operações inválidas.
- Verificação de disponibilidade dos produtos antes da criação dos pedidos.

## 👥 Desenvolvedores

Projeto desenvolvido por:

- Renan
- Eriosvaldo

## 🎓 Contexto acadêmico

Projeto desenvolvido como atividade acadêmica do curso de Ciência da Computação, com a finalidade de colocar em prática conhecimentos de programação, desenvolvimento web, banco de dados, arquitetura de software e engenharia de software.
