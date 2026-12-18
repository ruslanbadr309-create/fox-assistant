import 'dotenv/config';
import express from 'express';
import OpenAI from 'openai';

const app = express();
app.use(express.json({limit:'64kb'}));
app.use(express.static('public'));
const client = new OpenAI({apiKey: process.env.OPENAI_API_KEY});
const model = process.env.OPENAI_MODEL || 'gpt-6.3-astra';

app.post('/api/chat', async (req,res) => {
  try {
    const messages = Array.isArray(req.body?.messages) ? req.body.messages : [];
    if (!messages.length || messages.length > 20) return res.status(400).json({error:'Некорректная история диалога.'});
    const clean = messages.map(m => {
      if (!['user','assistant'].includes(m.role) || typeof m.content !== 'string') throw new Error('Некорректное сообщение.');
      return {role:m.role, content:m.content.slice(0,6000)};
    });
    const response = await client.responses.create({
      model,
      instructions: 'Ты Фокс — дружелюбный, умный и практичный личный ИИ-помощник. Отвечай на русском, если пользователь пишет по-русски. Будь честным, не выдумывай выполненные действия. Давай понятные пошаговые советы.',
      input: clean
    });
    res.json({reply: response.output_text || 'Не получилось сформировать ответ. Попробуй ещё раз.'});
  } catch (err) {
    console.error(err);
    res.status(500).json({error: process.env.NODE_ENV === 'production' ? 'Не удалось получить ответ от ИИ.' : err.message});
  }
});
const port = process.env.PORT || 3000;
app.listen(port,()=>console.log(`Fox is running on http://localhost:${port}`));
