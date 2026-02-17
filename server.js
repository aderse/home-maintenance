import express from 'express';
import cors from 'cors';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3001;
const DATA_FILE = path.join(__dirname, 'data.json');

app.use(cors());
app.use(express.json());

// Helper to read data
async function readData() {
    try {
        const data = await fs.readFile(DATA_FILE, 'utf-8');
        return JSON.parse(data);
    } catch (error) {
        console.error('Error reading data:', error);
        return { maintenance: [], reminders: [] };
    }
}

// Helper to write data
async function writeData(data) {
    try {
        await fs.writeFile(DATA_FILE, JSON.stringify(data, null, 2));
    } catch (error) {
        console.error('Error writing data:', error);
    }
}

// Routes
app.get('/api/data', async (req, res) => {
    const data = await readData();
    res.json(data);
});

app.post('/api/data', async (req, res) => {
    const newData = req.body;
    await writeData(newData);
    res.json({ success: true });
});

// Legacy routes for backward compatibility (optional but safer)
app.get('/api/maintenance', async (req, res) => {
    const data = await readData();
    res.json(data.maintenance || []);
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
