const fs = require('fs');
const path = require('path');
const express = require('express');

const router = express.Router();

const CURATED_VIDEOS = [
  {
    id: 'v1',
    title: 'Australia v India, Cricket World Cup 2023 Final highlights',
    category: 'International',
    youtubeId: 'YqKYpgZ9FWU',
    channel: 'ICC Official Highlights',
    duration: '14:20',
  },
  {
    id: 'v2',
    title: "Australia v India, Women's T20 World Cup 2026 highlights",
    category: 'Women',
    youtubeId: 'Uvqo-q_V7P0',
    channel: 'ICC Official Highlights',
    duration: '08:45',
  },
  {
    id: 'v3',
    title: 'The Greatest Chase: India v Australia montage',
    category: 'Women',
    youtubeId: 'j8R2cl8xA70',
    channel: 'ICC Official Highlights',
    duration: '06:18',
  },
  {
    id: 'v4',
    title: 'Perth Scorchers v Sydney Sixers, BBL 15 Final highlights',
    category: 'T20 Leagues',
    youtubeId: 'PCD2IcoDyJs',
    channel: 'BBL Official',
    duration: '10:32',
  },
  {
    id: 'v5',
    title: 'Full match: BBL 01 Final',
    category: 'T20 Leagues',
    youtubeId: 'YRC2-JGAm3k',
    channel: 'BBL Official',
    duration: '18:05',
  },
  {
    id: 'v6',
    title: 'Creating a lasting legacy through hosting the U19 World Cup 2026',
    category: 'Under-19',
    youtubeId: 'l89OFRnux-M',
    channel: 'ICC U19 Official',
    duration: '05:54',
  },
];

router.get('/', (_req, res) => {
  res.status(200).json({ videos: CURATED_VIDEOS });
});

// Stream local MP4/WebM files with HTTP Range support if present in backend/videos/
router.get('/stream/:filename', (req, res) => {
  const safeName = path.basename(req.params.filename || '');
  const videoPath = path.resolve(__dirname, '../../videos', safeName);

  if (!fs.existsSync(videoPath)) {
    return res.status(404).json({ message: 'Video file not found.' });
  }

  const stat = fs.statSync(videoPath);
  const fileSize = stat.size;
  const range = req.headers.range;
  const contentType = safeName.endsWith('.webm') ? 'video/webm' : 'video/mp4';

  if (range) {
    const parts = range.replace(/bytes=/, '').split('-');
    const start = parseInt(parts[0], 10);
    const end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1;
    const chunkSize = end - start + 1;

    res.writeHead(206, {
      'Content-Range': `bytes ${start}-${end}/${fileSize}`,
      'Accept-Ranges': 'bytes',
      'Content-Length': chunkSize,
      'Content-Type': contentType,
    });
    fs.createReadStream(videoPath, { start, end }).pipe(res);
  } else {
    res.writeHead(200, {
      'Content-Length': fileSize,
      'Accept-Ranges': 'bytes',
      'Content-Type': contentType,
    });
    fs.createReadStream(videoPath).pipe(res);
  }
});

module.exports = router;
