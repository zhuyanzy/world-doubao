const express = require('express');
const cors = require('cors');
const path = require('path');

const worldSeedRouter = require('./routes/worldSeed');
const memoryRouter = require('./routes/memory');
const generationRouter = require('./routes/generation');

const app = express();
const PORT = process.env.PORT || 18080;

app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.static(path.join(__dirname, '../public')));

app.use('/api/world-seed', worldSeedRouter);
app.use('/api/memory', memoryRouter);
app.use('/api/generation', generationRouter);

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/index.html'));
});

app.listen(PORT, () => {
  console.log(`清醒之蛋世界生成系统运行在 http://localhost:${PORT}`);
});
