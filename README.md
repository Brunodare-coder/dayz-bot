# 🎮 DayZ Discord Bot

Bot completo para gerenciar seu servidor de DayZ no Discord.

## Funcionalidades
- ✅ Boas-vindas automáticas
- ✅ Sistema de tickets
- ✅ Comandos de informação (!ip, !regras, !mods, !status)
- ✅ Sistema de cargos por reação
- ✅ Limpeza de mensagens

## Instalação

1. Instale o [Node.js](https://nodejs.org/) (v18+)
2. Extraia os arquivos do bot
3. Abra o terminal na pasta do bot
4. Execute: `npm install`
5. Renomeie `.env.example` para `.env`
6. Preencha o `.env` com suas informações
7. Execute: `npm start`

## Configuração do .env

| Variável | Descrição |
|----------|-----------|
| DISCORD_TOKEN | Token do bot (Discord Developer Portal) |
| GUILD_ID | ID do seu servidor Discord |
| WELCOME_CHANNEL_ID | ID do canal de boas-vindas |
| TICKET_CATEGORY_ID | ID da categoria para tickets |
| DAYZ_SERVER_IP | IP:Porta do servidor DayZ |

## Personalizando

Edite o objeto `CONFIG` no `index.js` para alterar:
- Regras do servidor
- Lista de mods
- Cores dos embeds
- Nome do servidor
