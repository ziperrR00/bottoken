const { Telegraf } = require('telegraf');
const fs = require('fs');
const path = require('path');
const axios = require('axios');

const botToken = '7937175701:AAHYmGnnfuC-fUaqCU0chnNhyVM4mlzksyw';
const adminId = '7013997051';
const github = {
  token: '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',
  repoOwner: 'shinepep6-dev',
  repoName: 'Database',
  filePath: 'tokens.json'
};

const bot = new Telegraf(botToken);
const roleFile = path.join(__dirname, 'admin.json');
if (!fs.existsSync(roleFile)) fs.writeFileSync(roleFile, JSON.stringify({ partner: [], moderators: [], resellers: [] }, null, 2));

function loadRoles() {
  return JSON.parse(fs.readFileSync(roleFile));
}
function saveRoles(data) {
  fs.writeFileSync(roleFile, JSON.stringify(data, null, 2));
}
function isAdmin(id) {
  return id.toString() === adminId.toString();
}
function isOwner(id) {
  const { owner } = loadRoles();
  return owner.includes(id.toString()) || isAdmin(id);
}
function isCeo(id) {
  const { ceo } = loadRoles();
  return ceo.includes(id.toString()) || isOwner(id);
}
function isModerator(id) {
  const { moderators } = loadRoles();
  return moderators.includes(id.toString()) || isCeo(id);
}
function isPt(id) {
  const { partner } = loadRoles();
  return partner.includes(id.toString()) || isModerator(id);
}
function isTk(id) {
  const { tangankanan } = loadRoles();
  return tangankanan.includes(id.toString()) || isCeo(id);
}
function isAsis(id) {
  const { asisten } = loadRoles();
  return asisten.includes(id.toString()) || isAdmin(id);
}
function isReseller(id) {
  const { resellers } = loadRoles();
  return resellers.includes(id.toString()) || isPt(id);
}
function addRole(type, id) {
  const roles = loadRoles();
  if (!roles[type].includes(id)) {
    roles[type].push(id);
    saveRoles(roles);
  }
}
function removeRole(type, id) {
  const roles = loadRoles();
  roles[type] = roles[type].filter(i => i !== id);
  saveRoles(roles);
}

const baseUrl = `https://api.github.com/repos/${github.repoOwner}/${github.repoName}/contents/${github.filePath}`;
const headers = {
  Authorization: `token ${github.token}`,
  'Accept': 'application/vnd.github.v3+json'
};

async function getFileContent() {
  try {
    const { data } = await axios.get(baseUrl, { headers });
    let content = Buffer.from(data.content, 'base64').toString('utf8');
    let parsed = JSON.parse(content);
    return { content: parsed.tokens || [], sha: data.sha };
  } catch (error) {
    if (error.response && error.response.status === 404) {
      return { content: [], sha: null };
    }
    throw new Error("Gagal mengambil data dari GitHub.");
  }
}

async function updateFileContent(newContent, sha) {
  const payload = {
    message: "Update tokens",
    content: Buffer.from(JSON.stringify({ tokens: newContent }, null, 2)).toString('base64'),
    sha: sha || undefined,
  };
  await axios.put(baseUrl, payload, { headers });
}

async function addToken(token) {
  const { content, sha } = await getFileContent();
  if (content.includes(token)) throw new Error("Token sudah ada.");
  content.push(token);
  await updateFileContent(content, sha);
}
async function deleteToken(token) {
  const { content, sha } = await getFileContent();
  const newContent = content.filter(t => t !== token);
  await updateFileContent(newContent, sha);
}
async function getTokens() {
  const { content } = await getFileContent();
  return content;
}

// Start Command
bot.start(async (ctx) => {
  const chatId = ctx.chat.id;
  const ownerLink = 'https://t.me/xdazelluv';
  const channelLink = 'https://t.me/aboutdazel';

  const text = `
\`\`\`
┏━━〔 𝗗𝗔𝗭𝗘𝗟 𝗫𝗢𝗫𝗢 〕━━━
┃➳ Author : 𝗗𝗮𝘇𝗲𝗹 𝗫𝗼𝘅𝗼 
┃➳ Developer : @Xdazel
┗━━━━━━━━━━━━━━━━━━━

┏━━〔 𝗗𝗔𝗧𝗔𝗕𝗔𝗦𝗘 〕━━━
┃➳ /𝚊𝚍𝚍𝚝𝚘𝚔𝚎𝚗 <𝚝𝚘𝚔𝚎𝚗>
┃➳ /𝚍𝚎𝚕𝚝𝚘𝚔𝚎𝚗 <𝚝𝚘𝚔𝚎𝚗>
┃➳ /𝚕𝚒𝚜𝚝𝚝𝚘𝚔𝚎𝚗 <𝚌𝚎𝚔 𝚝𝚘𝚔𝚎𝚗> 
┗━━━━━━━━━━━━━━━━━━━
┏━━〔 𝗥𝗘𝗦𝗘𝗟𝗟𝗘𝗥 〕━━━
┃➳ /𝚊𝚍𝚍𝚜𝚎𝚕𝚕𝚎𝚛 <𝚒𝚍>
┃➳ /𝚍𝚎𝚕𝚜𝚎𝚕𝚕𝚎𝚛 <𝚒𝚍>
┗━━━━━━━━━━━━━━━━━━━
┏━━〔 𝗣𝗔𝗥𝗧𝗡𝗘𝗥 〕━━━
┃➳ /𝚊𝚍𝚍𝚙𝚝 <𝚒𝚍>
┃➳ /𝚊𝚍𝚍𝚙𝚝 <𝚒𝚍>
┗━━━━━━━━━━━━━━━━━━━
┏━━〔 𝗠𝗢𝗗𝗘𝗥𝗔𝗧𝗢𝗥 〕━━━
┃➳ /𝚊𝚍𝚍𝚖𝚘𝚍𝚜 <𝚒𝚍>
┃➳ /𝚍𝚎𝚕𝚖𝚘𝚍𝚜 <𝚒𝚍>
┗━━━━━━━━━━━━━━━━━━━
┏━━〔 𝗖𝗘𝗢 〕━━━
┃➳ /𝚊𝚍𝚍𝚌𝚎𝚘 <𝚒𝚍>
┃➳ /𝚍𝚎𝚕𝚌𝚎𝚘 <𝚒𝚍>
┗━━━━━━━━━━━━━━━━━━━
┏━━〔 𝗢𝗪𝗡𝗘𝗥 〕━━━
┃➳ /𝚊𝚍𝚍𝚘𝚠𝚗𝚎𝚛 <𝚒𝚍>
┃➳ /𝚍𝚎𝚕𝚘𝚠𝚗𝚎𝚛 <𝚒𝚍>
┗━━━━━━━━━━━━━━━━━━━
┏━━〔 𝗧𝗔𝗡𝗚𝗔𝗡 𝗞𝗔𝗡𝗔𝗡 〕━━━
┃➳ /𝚊𝚍𝚍𝚝𝚔 <𝚒𝚍>
┃➳ /𝚍𝚎𝚕𝚝𝚔 <𝚒𝚍>
┗━━━━━━━━━━━━━━━━━━━
┏━━〔 𝗔𝗦𝗜𝗦𝗧𝗘𝗡 〕━━━
┃➳ /𝚊𝚍𝚍𝚊𝚜𝚒𝚜 <𝚒𝚍>
┃➳ /𝚍𝚎𝚕𝚊𝚜𝚒𝚜 <𝚒𝚍>
┗━━━━━━━━━━━━━━━━━━━
\`\`\`
⏤͟͟͞͞𝗗𝗔𝗭𝗘𝗟 ─𝗫𝗢𝗫𝗢`;

  await ctx.telegram.sendPhoto(chatId, "https://files.catbox.moe/ilmqos.jpg", {
    caption: text,
    parse_mode: "MarkdownV2",
    reply_markup: {
      inline_keyboard: [
        [
          { text: "𝐌͢𝐄͡𝐍͢𝐔͡", url: ownerLink },
          { text: "𝐈͢𝐍͡𝐅͢𝐎͡𝐑͢𝐌͡𝐀͢𝐓͡𝐈͢𝐎͡𝐍͢l", url: channelLink }
        ]
      ]
    }
  });
});

// Command Handlers
bot.command('addtoken', async (ctx) => {
  if (!isReseller(ctx.from.id)) return ctx.reply("❌ Akses ditolak.");
  const args = ctx.message.text.split(' ');
  if (args.length < 2) return ctx.reply("Format: /addtoken [token]");
  try {
    await addToken(args[1]);
    ctx.reply("✅ Token ditambahkan.");
  } catch (err) {
    ctx.reply("⚠️ " + err.message);
  }
});
bot.command('deltoken', async (ctx) => {
  if (!isReseller(ctx.from.id)) return ctx.reply("❌ Akses ditolak.");
  const args = ctx.message.text.split(' ');
  if (args.length < 2) return ctx.reply("Format: /deltoken [token]");
  try {
    await deleteToken(args[1]);
    ctx.reply("✅ Token dihapus.");
  } catch (err) {
    ctx.reply("⚠️ Gagal menghapus token.");
  }
});
bot.command('listtoken', async (ctx) => {
  if (!isModerator(ctx.from.id)) return ctx.reply("❌ Akses ditolak.");
  try {
    const tokens = await getTokens();
    if (tokens.length === 0) return ctx.reply("Tidak ada token.");
    const msg = tokens.map((t, i) => {
      const masked = t.length > 10 ? `${t.slice(0, 5)}*****${t.slice(-5)}` : `${t.slice(0, 2)}*****${t.slice(-2)}`;
      return `${i + 1}. \`${masked}\``;
    }).join('\n');
    ctx.reply(`Daftar Token (disamarkan):\n${msg}`, { parse_mode: "Markdown" });
  } catch {
    ctx.reply("⚠️ Gagal mengambil token.");
  }
});
bot.command('addseller', async (ctx) => {
  if (!isPt(ctx.from.id)) return ctx.reply("❌ Akses ditolak.");
  const args = ctx.message.text.split(' ');
  if (args.length < 2) return ctx.reply("Format: /addseller [user_id]");
  addRole('resellers', args[1]);
  ctx.reply("✅ Reseller ditambahkan.");
});
bot.command('delseller', async (ctx) => {
  if (!isPt(ctx.from.id)) return ctx.reply("❌ Akses ditolak.");
  const args = ctx.message.text.split(' ');
  if (args.length < 2) return ctx.reply("Format: /delseller [user_id]");
  removeRole('resellers', args[1]);
  ctx.reply("✅ Reseller dihapus.");
});
bot.command('addpt', async (ctx) => {
  if (!isModerator(ctx.from.id)) return ctx.reply("❌ Akses ditolak.");
  const args = ctx.message.text.split(' ');
  if (args.length < 2) return ctx.reply("Format: /addpt [user_id]");
  addRole('partner', args[1]);
  ctx.reply("✅ Pt ditambahkan.");
});
bot.command('delpt', async (ctx) => {
  if (!isModerator(ctx.from.id)) return ctx.reply("❌ Akses ditolak.");
  const args = ctx.message.text.split(' ');
  if (args.length < 2) return ctx.reply("Format: /delpt [user_id]");
  removeRole('partner', args[1]);
  ctx.reply("✅ Pt dihapus.");
});
bot.command('addmods', async (ctx) => {
  if (!isCeo(ctx.from.id)) return ctx.reply("❌ Akses ditolak.");
  const args = ctx.message.text.split(' ');
  if (args.length < 2) return ctx.reply("Format: /addmods [user_id]");
  addRole('moderators', args[1]);
  ctx.reply("✅ Moderator ditambahkan.");
});
bot.command('delmods', async (ctx) => {
  if (!isCeo(ctx.from.id)) return ctx.reply("❌ Akses ditolak.");
  const args = ctx.message.text.split(' ');
  if (args.length < 2) return ctx.reply("Format: /delmods [user_id]");
  removeRole('moderators', args[1]);
  ctx.reply("✅ Moderator dihapus.");
});
bot.command('addceo', async (ctx) => {
  if (!isOwner(ctx.from.id)) return ctx.reply("❌ Akses ditolak.");
  const args = ctx.message.text.split(' ');
  if (args.length < 2) return ctx.reply("Format: /addceo [user_id]");
  addRole('ceo', args[1]);
  ctx.reply("✅ Ceo ditambahkan.");
});
bot.command('delceo', async (ctx) => {
  if (!isOwner(ctx.from.id)) return ctx.reply("❌ Akses ditolak.");
  const args = ctx.message.text.split(' ');
  if (args.length < 2) return ctx.reply("Format: /delceo [user_id]");
  removeRole('ceo', args[1]);
  ctx.reply("✅ Ceo dihapus.");
});
bot.command('addowner', async (ctx) => {
  if (!isAdmin(ctx.from.id)) return ctx.reply("❌ Akses hanya untuk admin.");
  const args = ctx.message.text.split(' ');
  if (args.length < 2) return ctx.reply("Format: /addowner [user_id]");
  addRole('owner', args[1]);
  ctx.reply("✅ Owner ditambahkan.");
});
bot.command('delowner', async (ctx) => {
  if (!isAdmin(ctx.from.id)) return ctx.reply("❌ Akses hanya untuk admin.");
  const args = ctx.message.text.split(' ');
  if (args.length < 2) return ctx.reply("Format: /delowner [user_id]");
  removeRole('owner', args[1]);
  ctx.reply("✅ Owner dihapus.");
});
bot.command('addtk', async (ctx) => {
  if (!isOwner(ctx.from.id)) return ctx.reply("❌ Akses hanya untuk admin.");
  const args = ctx.message.text.split(' ');
  if (args.length < 2) return ctx.reply("Format: /addtk [user_id]");
  addRole('tangankanan', args[1]);
  ctx.reply("✅ Tk ditambahkan.");
});
bot.command('deltk', async (ctx) => {
  if (!isOwner(ctx.from.id)) return ctx.reply("❌ Akses hanya untuk admin.");
  const args = ctx.message.text.split(' ');
  if (args.length < 2) return ctx.reply("Format: /deltk [user_id]");
  removeRole('tangankanan', args[1]);
  ctx.reply("✅ Tk dihapus.");
});
bot.command('addasis', async (ctx) => {
  if (!isAdmin(ctx.from.id)) return ctx.reply("❌ Akses hanya untuk admin.");
  const args = ctx.message.text.split(' ');
  if (args.length < 2) return ctx.reply("Format: /addasis [user_id]");
  addRole('asisten', args[1]);
  ctx.reply("✅ Asisten ditambahkan.");
});
bot.command('delasis', async (ctx) => {
  if (!isAdmin(ctx.from.id)) return ctx.reply("❌ Akses hanya untuk admin.");
  const args = ctx.message.text.split(' ');
  if (args.length < 2) return ctx.reply("Format: /delasis [user_id]");
  removeRole('asisten', args[1]);
  ctx.reply("✅ Asisten dihapus.");
});
bot.launch();
console.log("Bot sedang berjalan...");