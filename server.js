const express = require('express');
const cors = require('cors');
const multer = require('multer');
const upload = multer();
const app = express();

app.use(cors());
app.use(express.json());

const SLIPOK_URL = 'https://api.slipok.com/api/line/apikey/83024';
const SLIPOK_KEY = 'SLIPOKRFCSHLE';

// API เช็กสลิป
app.post('/api/verify-slip', upload.single('slip'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'ไม่พบไฟล์สลิป' });
    }

    const expectedAmount = req.body.amount;
    const formData = new FormData();
    const blob = new Blob([req.file.buffer], { type: req.file.mimetype });
    formData.append('files', blob, req.file.originalname);
    if (expectedAmount) {
      formData.append('amount', expectedAmount);
    }

    const response = await fetch(SLIPOK_URL, {
      method: 'POST',
      headers: { 'x-authorization': SLIPOK_KEY },
      body: formData
    });

    const result = await response.json();
    res.json(result);
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'ไม่สามารถติดต่อเซิร์ฟเวอร์ SlipOK ได้' });
  }
});

// ใช้ PORT ที่ Cloud จัดการให้ หรือ 3000 สำหรับรันในเครื่อง
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});