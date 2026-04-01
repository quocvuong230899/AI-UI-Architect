const express = require('express');
const cors = require('cors');
const multer = require('multer');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

const upload = multer({ storage: multer.memoryStorage() });

app.post('/api/generate-code', upload.single('image'), async (req, res) => {
    try {
        const apiKey = process.env.GEMINI_API_KEY;
        const modelName = "gemini-3.1-flash-lite-preview";
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${apiKey}`;

        const prompt = "Bạn là chuyên gia Frontend. Hãy tạo code HTML và Tailwind CSS. Chỉ trả về code, không giải thích.";
        
        let contents = [{
            parts: [{ text: `${prompt}\n${req.body.text || ""}` }]
        }];

        if (req.file) {
            contents[0].parts.push({
                inline_data: {
                    mime_type: req.file.mimetype,
                    data: req.file.buffer.toString("base64")
                }
            });
        }

        const response = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ contents })
        });

        const data = await response.json();
        
        if (data.error) throw new Error(data.error.message);

        const generatedCode = data.candidates[0].content.parts[0].text;
        res.json({ code: generatedCode });

    } catch (error) {
        console.error("Lỗi:", error.message);
        res.status(500).json({ error: error.message });
    }
});

app.listen(5000, () => console.log('✅ Backend đang chạy tại port 5000'));