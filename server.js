require('dotenv').config();
const express = require('express');
const { Innertube } = require('youtubei.js');

const app = express();
app.use(express.json());

const API_SECRET = process.env.API_SECRET || "diablo_yt_secret_123";

app.post('/api/ytdl', async (req, res) => {
    const { url, type } = req.body; 
    const apiKey = req.headers['x-api-key'];

    if (apiKey !== API_SECRET) {
        return res.status(401).json({ error: "Unauthorized access" });
    }
    if (!url) return res.status(400).json({ error: "YouTube URL is required" });

    try {
        const isAudio = type === 'audio';
        const videoId = url.split('v=')[1] || url.split('/').pop();
        
        // youtubei.js দিয়ে ডাউনলোড
        const youtube = await Innertube.create();
        
        // স্ট্রিম তৈরি করা
        const stream = await youtube.download(videoId, {
            type: isAudio ? 'audio' : 'video',
            quality: isAudio ? 'best' : '360p', // ভিডিওর জন্য ৩৬০p (ফাইল ছোট রাখতে)
            format: 'mp4'
        });

        res.writeHead(200, {
            'Content-Type': isAudio ? 'audio/mp4' : 'video/mp4',
            'Content-Disposition': `attachment; filename="download.${isAudio ? 'm4a' : 'mp4'}"`
        });
        
        // স্ট্রিম পাঠানো
        for await (const chunk of stream) {
            res.write(chunk);
        }
        res.end();

    } catch (error) {
        console.error("YTDL API Error:", error.message);
        res.status(500).json({ success: false, error: error.message }); 
    }
});

app.get('/', (req, res) => {
    res.json({ status: "online", name: "Diablo YT Downloader API (youtubei.js)" });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`🚀 YouTube Downloader API is running on port ${PORT}`);
});