require('dotenv').config();
const express = require('express');
const cors = require('cors');
const ytdl = require('@distube/ytdl-core');

const app = express();
app.use(cors());
app.use(express.json());

// এপিআই সিকিউরিটি চেক (যাতে অন্য কেউ তোর এপিআই ব্যবহার করতে না পারে)
const API_SECRET = process.env.API_SECRET || "diablo_yt_secret_123";

app.post('/api/ytdl', async (req, res) => {
    const { url, type } = req.body; // type = 'audio' or 'video'
    const apiKey = req.headers['x-api-key'];

    if (apiKey !== API_SECRET) {
        return res.status(401).json({ error: "Unauthorized access" });
    }

    if (!url) return res.status(400).json({ error: "YouTube URL is required" });

    try {
        const isAudio = type === 'audio';
        const info = await ytdl.getInfo(url);
        
        res.setHeader('Content-Type', isAudio ? 'audio/mpeg' : 'video/mp4');
        res.setHeader('Content-Disposition', `attachment; filename="download.${isAudio ? 'mp3' : 'mp4'}"`);
        
        // ভিডিও স্ট্রিম করা
        ytdl(url, { 
            filter: isAudio ? 'audioonly' : 'audioandvideo', 
            quality: isAudio ? 'highestaudio' : 'highestvideo' 
        }).pipe(res);

    } catch (error) {
        console.error("YTDL API Error:", error.message);
        res.status(500).json({ success: false, error: "Failed to download. YouTube might be blocking the server IP." });
    }
});

// হেলথ চেক রাউট (সার্ভার লাইভ কি না দেখার জন্য)
app.get('/', (req, res) => {
    res.json({ status: "online", name: "Diablo YT Downloader API" });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`🚀 YouTube Downloader API is running on port ${PORT}`);
});