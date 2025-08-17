// Simple Telegram Bot for verification
// Run: node telegram-bot.js

const https = require('https');
const http = require('http');

const BOT_TOKEN = '8118662515:AAHPtZjPM3kIiX7jdblLtMIgKfBfAPVmN8c';
const API_BASE_URL = 'http://localhost:5000';

// Simple HTTP request helper
function makeRequest(url, options = {}) {
  return new Promise((resolve, reject) => {
    const isHttps = url.startsWith('https://');
    const requestModule = isHttps ? https : http;
    
    const req = requestModule.request(url, options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => resolve({ status: res.statusCode, data }));
    });
    req.on('error', reject);
    if (options.body) req.write(options.body);
    req.end();
  });
}

// Send message to Telegram
async function sendMessage(chatId, text, keyboard = null) {
  const url = `https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`;
  const body = JSON.stringify({
    chat_id: chatId,
    text: text,
    parse_mode: 'HTML',
    reply_markup: keyboard
  });

  try {
    await makeRequest(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body
    });
  } catch (error) {
    console.error('Error sending message:', error);
  }
}

// Process incoming updates
async function processUpdate(update) {
  if (!update.message) return;

  const chatId = update.message.chat.id;
  const text = update.message.text;
  const username = update.message.from.username;
  const telegramId = update.message.from.id.toString();

  console.log(`Message from ${username} (${telegramId}): ${text}`);

  if (text === '/start') {
    await sendMessage(chatId, 
      '🎉 Ласкаво просимо до Dream!\n\n' +
      'Надішліть мені ваш номер телефону та код підтвердження у форматі:\n' +
      '<code>+380730672127 123456</code>\n\n' +
      'Цей код ви отримали при реєстрації на сайті.'
    );
    return;
  }

  // Parse phone and code from message
  const parts = text.trim().split(' ');
  if (parts.length === 2) {
    const [phone, code] = parts;
    
    try {
      // Check if verification exists
      const checkUrl = `${API_BASE_URL}/api/telegram/verification/${encodeURIComponent(phone)}/${code}`;
      const checkResponse = await fetch(checkUrl);
      const checkData = await checkResponse.json();

      if (!checkData.success) {
        await sendMessage(chatId, 
          '❌ Код не знайдений або застарілий.\n\n' +
          'Перевірте правильність номеру телефону та коду, або спробуйте отримати новий код на сайті.'
        );
        return;
      }

      // Verify the code
      const verifyResponse = await fetch(`${API_BASE_URL}/api/telegram/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone,
          code,
          telegramId,
          telegramUsername: username
        })
      });

      const verifyData = await verifyResponse.json();

      if (verifyData.success) {
        await sendMessage(chatId, 
          '✅ Верифікація успішна!\n\n' +
          'Ваш аккаунт тепер підключений до Telegram. ' +
          'Ви можете повернутися на сайт та увійти у свій аккаунт.'
        );
      } else {
        await sendMessage(chatId, 
          '❌ Помилка верифікації.\n\n' +
          verifyData.message || 'Спробуйте ще раз або зверніться до підтримки.'
        );
      }

    } catch (error) {
      console.error('Verification error:', error);
      await sendMessage(chatId, 
        '❌ Помилка сервера.\n\n' +
        'Спробуйте пізніше або зверніться до підтримки.'
      );
    }
  } else {
    await sendMessage(chatId, 
      '📋 Неправильний формат.\n\n' +
      'Надішліть номер телефону та код у форматі:\n' +
      '<code>+380730672127 123456</code>'
    );
  }
}

// Long polling to get updates
async function getUpdates(offset = 0) {
  try {
    const url = `https://api.telegram.org/bot${BOT_TOKEN}/getUpdates?offset=${offset}&timeout=30`;
    const response = await makeRequest(url);
    const data = JSON.parse(response.data);

    if (data.ok && data.result.length > 0) {
      for (const update of data.result) {
        await processUpdate(update);
        offset = update.update_id + 1;
      }
    }

    // Continue polling
    setTimeout(() => getUpdates(offset), 1000);
  } catch (error) {
    console.error('Error getting updates:', error);
    setTimeout(() => getUpdates(offset), 5000);
  }
}

// Start the bot
console.log('🤖 Dream Telegram Bot started...');
console.log('📱 Send /start to begin verification');
getUpdates();