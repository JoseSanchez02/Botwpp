import pkg from 'whatsapp-web.js';
const { Client, LocalAuth } = pkg;
import qrcode from 'qrcode-terminal';
import { registerUser, loginUser, verifyToken, logoutUser, getActiveToken } from './database.js';
import { getWeather } from './weatherService.js';

const client = new Client({
  authStrategy: new LocalAuth(),
  puppeteer: {
    headless: true,
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-dev-shm-usage',
      '--disable-accelerated-2d-canvas',
      '--no-first-run',
      '--no-zygote',
      '--disable-gpu'
    ]
  }
});

client.on('qr', (qr) => {
  console.log('\nEscanea el código QR:');
  qrcode.generate(qr, { small: true });
});

client.on('authenticated', () => {
  console.log('Autenticación exitosa');
});

client.on('loading_screen', (percent, message) => {
  console.log('Cargando...', percent);
});

client.on('auth_failure', (msg) => {
  console.error('Error de autenticación:', msg);
});

client.on('ready', () => {
  console.log('Bot conectado');
  console.log('Comandos: !help, !register, !login, !logout, !weather');
});

// Manejar mensajes recibidos
client.on('message', async (message) => {
  await handleMessage(message);
});

// Manejar mensajes enviados (incluyendo mensajes a ti mismo)
client.on('message_create', async (message) => {
  await handleMessage(message);
});

async function handleMessage(message) {
  try {
    if (!message || !message.body) return;

    const body = message.body.trim();
    if (!body.startsWith('!')) return;

    const phone = message.from;

    if (body === '!help') {
      const helpMessage = `*Bot de WhatsApp*\n\n` +
        `*Autenticación:*\n` +
        `• !register <usuario> <contraseña>\n` +
        `• !login <contraseña>\n` +
        `• !logout\n\n` +
        `*Comandos:*\n` +
        `• !weather <ciudad> (requiere login)\n\n` +
        `Ejemplo: !weather Madrid`;

      await message.reply(helpMessage);
      return;
    }

    if (body.startsWith('!register')) {
      const parts = body.split(' ');
      if (parts.length < 3) {
        await message.reply('Uso: !register <usuario> <contraseña>');
        return;
      }

      const username = parts[1];
      const password = parts.slice(2).join(' ');

      const result = registerUser(phone, username, password);

      if (result.success) {
        await message.reply(`Usuario registrado: ${username}\nAhora usa: !login <contraseña>`);
      } else {
        await message.reply(`Error: ${result.error}`);
      }
      return;
    }

    if (body.startsWith('!login')) {
      const parts = body.split(' ');
      if (parts.length < 2) {
        await message.reply('Uso: !login <contraseña>');
        return;
      }

      const password = parts.slice(1).join(' ');
      const result = loginUser(phone, password);

      if (result.success) {
        await message.reply(`Login exitoso\nUsuario: ${result.user.username}\nToken: ${result.token}\n\nExpira en 24h`);
      } else {
        await message.reply(`Error: ${result.error}`);
      }
      return;
    }

    if (body === '!logout') {
      const token = getActiveToken(phone);

      if (!token) {
        await message.reply('No tienes sesión activa');
        return;
      }

      const result = logoutUser(token);

      if (result.success) {
        await message.reply('Sesión cerrada');
      } else {
        await message.reply(`Error: ${result.error}`);
      }
      return;
    }

    if (body.startsWith('!weather')) {
      const token = getActiveToken(phone);

      if (!token) {
        await message.reply('No estás autenticado.\nUsa: !register o !login');
        return;
      }

      const verification = verifyToken(token);

      if (!verification.success) {
        await message.reply('Sesión expirada. Usa: !login <contraseña>');
        return;
      }

      const parts = body.split(' ');
      if (parts.length < 2) {
        await message.reply('Uso: !weather <ciudad>\nEjemplo: !weather Madrid');
        return;
      }

      const cityName = parts.slice(1).join(' ');
      await message.reply(`Buscando clima para: ${cityName}...`);

      const weatherResult = await getWeather(cityName);

      if (weatherResult.success) {
        await message.reply(weatherResult.message);
      } else {
        await message.reply(`Error: ${weatherResult.error}`);
      }
      return;
    }

  } catch (error) {
    console.error('Error:', error);
    await message.reply('Error al procesar solicitud');
  }
}

client.on('disconnected', (reason) => {
  console.log('Cliente desconectado:', reason);
});

client.on('change_state', state => {
  console.log('Estado:', state);
});

console.log('Iniciando bot...');

client.initialize().catch(err => {
  console.error('Error al inicializar:', err.message);
  process.exit(1);
});

process.on('unhandledRejection', (error) => {
  if (error.message && error.message.includes('Execution context was destroyed')) {
    return;
  }
  console.error('Error:', error);
});

process.on('uncaughtException', (error) => {
  console.error('Excepción:', error);
});



