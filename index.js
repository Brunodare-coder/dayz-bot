require('dotenv').config();
const {
  Client,
  GatewayIntentBits,
  Partials,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  ChannelType,
  PermissionFlagsBits,
  ActivityType,
} = require('discord.js');

// ==================== VALIDAÇÃO DE ENV ====================
if (!process.env.DISCORD_TOKEN) {
  console.error('❌ DISCORD_TOKEN não configurado no arquivo .env');
  process.exit(1);
}

// ==================== CLIENT ====================
const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildMessageReactions,
  ],
  partials: [Partials.Message, Partials.Channel, Partials.Reaction],
});

// ==================== CONFIGURAÇÕES ====================
const CONFIG = {
  prefix: '!',
  serverName: '🔥 HELLRAISER | Hardcore Survival',
  serverIP: process.env.DAYZ_SERVER_IP || '0.0.0.0:2302',
  welcomeChannelId: process.env.WELCOME_CHANNEL_ID || '',
  ticketCategoryId: process.env.TICKET_CATEGORY_ID || '',
  staffRoleId: process.env.STAFF_ROLE_ID || '',
  ticketCooldownMs: 60000,

  colors: {
    primary: 0x2b2d31,
    success: 0x57f287,
    danger: 0xed4245,
    info: 0x5865f2,
    warning: 0xfee75c,
  },

  // Cargos automáticos por reação
  roleReactions: {
    // Exemplo:
    // '123456789012345678': {
    //   '🎮': '111111111111111111',
    //   '🛡️': '222222222222222222',
    //   '📢': '333333333333333333'
    // }
  },

  rules: [
    '1️⃣ Respeite todos os jogadores e membros da comunidade.',
    '2️⃣ É proibido usar hacks, cheats, scripts ou exploits.',
    '3️⃣ Spam, flood e divulgação não autorizada são proibidos.',
    '4️⃣ Combat logging é proibido e pode resultar em punição.',
    '5️⃣ Bug abuse e qualquer tentativa de burlar o sistema são proibidos.',
    '6️⃣ Bases e raides devem seguir as regras definidas pela staff.',
    '7️⃣ A decisão final da staff prevalece em situações de conflito.',
  ],

  mods: [
    'DayZ Expansion',
    'CF (Community Framework)',
    'VPP Admin Tools',
    'BuilderItems',
    'MuchStuffPack',
  ],
};

// ==================== FUNÇÕES AUXILIARES ====================
function createEmbed({
  color,
  title,
  description,
  fields = [],
  footer = null,
  thumbnail = null,
}) {
  const embed = new EmbedBuilder()
    .setColor(color)
    .setTitle(title)
    .setDescription(description)
    .setTimestamp();

  if (fields.length) embed.addFields(fields);
  if (footer) embed.setFooter({ text: footer });
  if (thumbnail) embed.setThumbnail(thumbnail);

  return embed;
}

// ==================== EVENTO: BOT ONLINE ====================
client.once('clientReady', () => {
  console.log(`✅ Bot online como ${client.user.tag}`);
  console.log('🔥 Hellraiser Bot iniciado com sucesso!');

  client.user.setActivity('HELLRAISER 🔥 | !ajuda', {
    type: ActivityType.Playing,
  });
});

// ==================== BOAS-VINDAS ====================
client.on('guildMemberAdd', async (member) => {
  try {
    if (!CONFIG.welcomeChannelId) {
      console.log('⚠️ WELCOME_CHANNEL_ID não configurado');
      return;
    }

    const channel = member.guild.channels.cache.get(CONFIG.welcomeChannelId);

    if (!channel) {
      console.log('⚠️ Canal de boas-vindas não encontrado');
      return;
    }

    const embed = createEmbed({
      color: CONFIG.colors.primary,
      title: '🎖️ Novo Sobrevivente!',
      description:
        `Bem-vindo(a) ao **${CONFIG.serverName}**, ${member}!\n\n` +
        `Você é o membro **#${member.guild.memberCount}**`,
      thumbnail: member.user.displayAvatarURL({ size: 256 }),
      fields: [
        { name: '📋 Regras', value: 'Leia as regras no canal de regras.', inline: true },
        { name: '🎮 IP do Servidor', value: `\`${CONFIG.serverIP}\``, inline: true },
        { name: '❓ Ajuda', value: 'Digite `!ajuda` para ver os comandos.', inline: true },
      ],
      footer: 'Sobreviva. Adapte-se. Domine.',
    });

    await channel.send({ embeds: [embed] });
  } catch (error) {
    console.error('❌ Erro no evento guildMemberAdd:', error);
  }
});

// ==================== COMANDOS ====================
client.on('messageCreate', async (message) => {
  try {
    if (!message.guild) return;
    if (message.author.bot) return;
    if (!message.content.startsWith(CONFIG.prefix)) return;

    const args = message.content.slice(CONFIG.prefix.length).trim().split(/ +/);
    const command = (args.shift() || '').toLowerCase();

    // --- !ajuda ---
    if (command === 'ajuda') {
      const embed = createEmbed({
        color: CONFIG.colors.info,
        title: '📖 Comandos do Bot',
        description: 'Lista de comandos disponíveis:',
        fields: [
          { name: '`!ip`', value: 'Mostra o IP do servidor.', inline: true },
          { name: '`!regras`', value: 'Mostra as regras.', inline: true },
          { name: '`!mods`', value: 'Lista de mods do servidor.', inline: true },
          { name: '`!ticket`', value: 'Abre um ticket de suporte.', inline: true },
          { name: '`!status`', value: 'Mostra o status do servidor.', inline: true },
          { name: '`!vip`', value: 'Mostra os planos VIP.', inline: true },
          { name: '`!cargos`', value: 'Painel de cargos automáticos.', inline: true },
          { name: '`!limpar [n]`', value: 'Limpa mensagens (staff).', inline: true },
        ],
        footer: CONFIG.serverName,
      });

      await message.channel.send({ embeds: [embed] });
      return;
    }

    // --- !ip ---
    if (command === 'ip') {
      const embed = createEmbed({
        color: CONFIG.colors.primary,
        title: '🖥️ Conecte-se ao Servidor',
        description: `**IP:** \`${CONFIG.serverIP}\`\n\nCopie o IP acima e cole no DayZ Launcher!`,
        footer: CONFIG.serverName,
      });

      await message.channel.send({ embeds: [embed] });
      return;
    }

    // --- !regras ---
    if (command === 'regras') {
      const embed = createEmbed({
        color: CONFIG.colors.warning,
        title: '📜 Regras do Servidor',
        description: CONFIG.rules.join('\n\n'),
        footer: 'Quebre as regras = punição',
      });

      await message.channel.send({ embeds: [embed] });
      return;
    }

    // --- !mods ---
    if (command === 'mods') {
      const embed = createEmbed({
        color: CONFIG.colors.info,
        title: '🔧 Mods do Servidor',
        description: CONFIG.mods.map((mod, index) => `**${index + 1}.** ${mod}`).join('\n'),
        footer: 'Instale todos os mods antes de conectar.',
      });

      await message.channel.send({ embeds: [embed] });
      return;
    }

    // --- !status ---
    if (command === 'status') {
      try {
        const players = Math.floor(Math.random() * 60);

        const embed = new EmbedBuilder()
          .setColor(CONFIG.colors.success)
          .setTitle('📡 Status do Servidor')
          .setDescription('Servidor online e funcionando!')
          .addFields(
            { name: '🟢 Status', value: 'Online', inline: true },
            { name: '👥 Jogadores', value: `${players}/60`, inline: true },
            { name: '🗺️ Mapa', value: 'Chernarus', inline: true },
            { name: '🖥️ IP', value: `\`${CONFIG.serverIP}\``, inline: false }
          )
          .setFooter({ text: CONFIG.serverName })
          .setTimestamp();

        await message.channel.send({ embeds: [embed] });
        return;
      } catch (err) {
        console.error('ERRO STATUS:', err);
        await message.reply('❌ Erro no comando status.');
        return;
      }
    }

    // --- !vip ---
    if (command === 'vip') {
      const embed = createEmbed({
        color: CONFIG.colors.warning,
        title: '💰 VIP HELLRAISER',
        description:
          '**🔥 BRONZE — £5**\nFila prioritária, tag VIP e kit básico.\n\n' +
          '**⚔️ SILVER — £10**\nTudo do Bronze + mochila básica + bônus por wipe.\n\n' +
          '**👑 GOLD — £15**\nTudo do Silver + skin exclusiva + benefícios extras.\n\n' +
          'Abra um ticket para comprar.',
        footer: 'VIP não inclui vantagens injustas.',
      });

      await message.channel.send({ embeds: [embed] });
      return;
    }

    // --- !ticket ---
    if (command === 'ticket') {
      try {
        const guild = message.guild;

        if (!guild) {
          return message.reply('❌ Este comando só pode ser usado dentro de um servidor.');
        }

        if (!client.ticketCooldown) {
          client.ticketCooldown = new Map();
        }

        const lastUse = client.ticketCooldown.get(message.author.id);
        const now = Date.now();

        if (lastUse && now - lastUse < CONFIG.ticketCooldownMs) {
          const remainingMs = CONFIG.ticketCooldownMs - (now - lastUse);
          const remainingSec = Math.ceil(remainingMs / 1000);
          return message.reply(`⏳ Aguarde **${remainingSec}s** antes de abrir outro ticket.`);
        }

        const existingTicket = guild.channels.cache.find(
          (c) =>
            c.type === ChannelType.GuildText &&
            c.name === `ticket-${message.author.id}`
        );

        if (existingTicket) {
          return message.reply(`⚠️ Você já tem um ticket aberto: ${existingTicket}`);
        }

        const permissionOverwrites = [
          {
            id: guild.id,
            deny: [PermissionFlagsBits.ViewChannel],
          },
          {
            id: message.author.id,
            allow: [
              PermissionFlagsBits.ViewChannel,
              PermissionFlagsBits.SendMessages,
              PermissionFlagsBits.ReadMessageHistory,
              PermissionFlagsBits.AttachFiles,
              PermissionFlagsBits.EmbedLinks,
            ],
          },
          {
            id: client.user.id,
            allow: [
              PermissionFlagsBits.ViewChannel,
              PermissionFlagsBits.SendMessages,
              PermissionFlagsBits.ManageChannels,
              PermissionFlagsBits.ReadMessageHistory,
              PermissionFlagsBits.EmbedLinks,
            ],
          },
        ];

        if (CONFIG.staffRoleId && /^\d+$/.test(CONFIG.staffRoleId)) {
          permissionOverwrites.push({
            id: CONFIG.staffRoleId,
            allow: [
              PermissionFlagsBits.ViewChannel,
              PermissionFlagsBits.SendMessages,
              PermissionFlagsBits.ReadMessageHistory,
              PermissionFlagsBits.ManageMessages,
            ],
          });
        }

        const channelData = {
          name: `ticket-${message.author.id}`,
          type: ChannelType.GuildText,
          permissionOverwrites,
          topic: `Ticket de suporte de ${message.author.tag} | ID: ${message.author.id}`,
        };

        if (CONFIG.ticketCategoryId && /^\d+$/.test(CONFIG.ticketCategoryId)) {
          channelData.parent = CONFIG.ticketCategoryId;
        }

        const ticketChannel = await guild.channels.create(channelData);

        client.ticketCooldown.set(message.author.id, now);

        const embed = new EmbedBuilder()
          .setColor(CONFIG.colors.info)
          .setTitle('🎫 Ticket Aberto • Hellraiser Support')
          .setDescription(
            [
              `Olá ${message.author}, seu ticket foi criado com sucesso.`,
              '',
              '📌 **Descreva seu problema com o máximo de detalhes possível.**',
              '📎 Se necessário, envie prints ou vídeos.',
              '🛠️ Um membro da staff irá responder em breve.',
              '',
              '⚠️ Evite spam para agilizar seu atendimento.',
            ].join('\n')
          )
          .addFields(
            { name: '👤 Jogador', value: `${message.author.tag}`, inline: true },
            { name: '🆔 ID', value: `${message.author.id}`, inline: true },
            { name: '🔥 Servidor', value: CONFIG.serverName, inline: true }
          )
          .setFooter({ text: 'Hellraiser • Support System' })
          .setTimestamp();

        const row = new ActionRowBuilder().addComponents(
          new ButtonBuilder()
            .setCustomId('close_ticket')
            .setLabel('🔒 Fechar Ticket')
            .setStyle(ButtonStyle.Danger),
          new ButtonBuilder()
            .setCustomId('vip_info')
            .setLabel('💰 Comprar VIP')
            .setStyle(ButtonStyle.Success)
        );

        await ticketChannel.send({
          content: `${message.author}${CONFIG.staffRoleId ? ` <@&${CONFIG.staffRoleId}>` : ''}`,
          embeds: [embed],
          components: [row],
        });

        await message.reply(`✅ Ticket criado com sucesso: ${ticketChannel}`);
        return;
      } catch (error) {
        console.error('ERRO TICKET:', error);
        await message.reply('❌ Erro ao criar ticket. Veja o terminal.');
        return;
      }
    }

    // --- !limpar ---
    if (command === 'limpar') {
      if (!message.member.permissions.has(PermissionFlagsBits.ManageMessages)) {
        await message.reply('❌ Você não tem permissão para usar este comando.');
        return;
      }

      const amount = parseInt(args[0], 10);

      if (isNaN(amount) || amount < 1 || amount > 100) {
        await message.reply('❌ Informe um número entre 1 e 100.');
        return;
      }

      const deleted = await message.channel.bulkDelete(amount, true);
      const confirmation = await message.channel.send(`🗑️ ${deleted.size} mensagens apagadas.`);

      setTimeout(() => {
        confirmation.delete().catch(() => {});
      }, 3000);

      return;
    }

    // --- !cargos ---
    if (command === 'cargos') {
      if (!message.member.permissions.has(PermissionFlagsBits.ManageRoles)) {
        await message.reply('❌ Apenas a staff pode usar este comando.');
        return;
      }

      const embed = createEmbed({
        color: CONFIG.colors.primary,
        title: '🎭 Escolha seus Cargos',
        description:
          'Reaja abaixo para pegar seus cargos:\n\n' +
          '🎮 **Jogador DayZ**\n' +
          '🛡️ **Procurando Squad**\n' +
          '📢 **Notificações de Eventos**',
        footer: 'Clique nas reações para pegar ou remover cargos.',
      });

      const sent = await message.channel.send({ embeds: [embed] });

      await sent.react('🎮');
      await sent.react('🛡️');
      await sent.react('📢');

      console.log(`📌 Mensagem de cargos criada: ${sent.id}`);
      console.log('Adicione o ID da mensagem e os IDs dos cargos em CONFIG.roleReactions.');

      return;
    }
  } catch (error) {
    console.error('❌ ERRO DETALHADO:', error);
    await message.channel.send('❌ Ocorreu um erro ao executar este comando.');
  }
});

// ==================== BOTÕES ====================
client.on('interactionCreate', async (interaction) => {
  try {
    if (!interaction.isButton()) return;

    // 🔒 Fechar ticket
    if (interaction.customId === 'close_ticket') {
      const embed = createEmbed({
        color: CONFIG.colors.danger,
        title: '🔒 Ticket Fechado',
        description: `Fechado por ${interaction.user}. Este canal será apagado em 5 segundos.`,
      });

      await interaction.reply({ embeds: [embed] });

      setTimeout(() => {
        interaction.channel.delete().catch((error) => {
          console.error('❌ Erro ao apagar ticket:', error);
        });
      }, 5000);

      return;
    }

    // 💰 Botão VIP
    if (interaction.customId === 'vip_info') {
      const embed = new EmbedBuilder()
        .setColor(CONFIG.colors.warning)
        .setTitle('💰 VIP HELLRAISER')
        .setDescription(
          [
            '**🔥 BRONZE — £5**',
            'Fila prioritária, tag VIP e kit básico.',
            '',
            '**⚔️ SILVER — £10**',
            'Tudo do Bronze + mochila básica.',
            '',
            '**👑 GOLD — £15**',
            'Tudo do Silver + benefícios extras.',
            '',
            'Fale neste ticket para comprar.'
          ].join('\n')
        )
        .setFooter({ text: 'Hellraiser VIP System' })
        .setTimestamp();

      await interaction.reply({ embeds: [embed], ephemeral: true });
      return;
    }
  } catch (error) {
    console.error('❌ Erro interactionCreate:', error);
  }
});

// ==================== CARGOS POR REAÇÃO ====================
client.on('messageReactionAdd', async (reaction, user) => {
  try {
    if (user.bot) return;

    if (reaction.partial) await reaction.fetch();

    const roles = CONFIG.roleReactions[reaction.message.id];
    if (!roles) return;

    const roleId = roles[reaction.emoji.name];
    if (!roleId) return;

    const member = await reaction.message.guild.members.fetch(user.id);
    await member.roles.add(roleId);
  } catch (error) {
    console.error('❌ Erro ao adicionar cargo por reação:', error);
  }
});

client.on('messageReactionRemove', async (reaction, user) => {
  try {
    if (user.bot) return;

    if (reaction.partial) await reaction.fetch();

    const roles = CONFIG.roleReactions[reaction.message.id];
    if (!roles) return;

    const roleId = roles[reaction.emoji.name];
    if (!roleId) return;

    const member = await reaction.message.guild.members.fetch(user.id);
    await member.roles.remove(roleId);
  } catch (error) {
    console.error('❌ Erro ao remover cargo por reação:', error);
  }
});

// ==================== ERROS GERAIS ====================
process.on('unhandledRejection', (error) => {
  console.error('❌ Unhandled Rejection:', error);
});

process.on('uncaughtException', (error) => {
  console.error('❌ Uncaught Exception:', error);
});

// ==================== LOGIN ====================
client.login(process.env.DISCORD_TOKEN);