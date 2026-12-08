const fs = require('fs');
const path = require('path');

const DATA_FILE = path.join(__dirname, 'store-data.json');

// โหลดข้อมูลเริ่มต้นถ้ายังไม่มีไฟล์
const getDefaultData = () => ({
  settings: { shopName: 'ร้านอาหารของคุณโต๋', tagline: 'อร่อย สะอาด สดใหม่ทุกวัน', promptpayId: '0955048771', deliveryFee: 40, orderPrefix: 'SD', maxQtyPerItem: 20, acceptingOrders: true },
  products: [],
  addons: [],
  orders: []
});

// อ่านข้อมูลจากเซิร์ฟเวอร์
app.get('/api/store', (req, res) => {
  try {
    if (!fs.existsSync(DATA_FILE)) {
      fs.writeFileSync(DATA_FILE, JSON.stringify(getDefaultData(), null, 2));
    }
    const data = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, message: 'อ่านข้อมูลไม่สำเร็จ' });
  }
});

// บันทึกข้อมูลร้านค้า (จากหน้าแอดมิน)
app.post('/api/store', (req, res) => {
  try {
    const newData = req.body;
    let currentData = {};
    if (fs.existsSync(DATA_FILE)) {
      currentData = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
    }
    
    // อัปเดตเฉพาะข้อมูลร้าน เมนู และ Add-on โดยเก็บออเดอร์เดิมไว้
    const savedData = {
      settings: newData.settings || currentData.settings,
      products: newData.products || currentData.products || [],
      addons: newData.addons || currentData.addons || [],
      orders: currentData.orders || []
    };

    fs.writeFileSync(DATA_FILE, JSON.stringify(savedData, null, 2));
    res.json({ success: true, message: 'บันทึกข้อมูลสำเร็จ' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'บันทึกข้อมูลไม่สำเร็จ' });
  }
});

// ดึงรายการออเดอร์
app.get('/api/orders', (req, res) => {
  try {
    if (!fs.existsSync(DATA_FILE)) return res.json({ success: true, data: [] });
    const data = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
    res.json({ success: true, data: data.orders || [] });
  } catch (err) {
    res.status(500).json({ success: false, message: 'ดึงออเดอร์ไม่สำเร็จ' });
  }
});

// บันทึกออเดอร์ใหม่ (เมื่อลูกค้าสั่งซื้อสำเร็จ)
app.post('/api/orders', (req, res) => {
  try {
    const newOrder = req.body;
    let data = fs.existsSync(DATA_FILE) ? JSON.parse(fs.readFileSync(DATA_FILE, 'utf8')) : getDefaultData();
    
    if (!data.orders) data.orders = [];
    data.orders.unshift(newOrder); // เอาออเดอร์ใหม่ไว้บนสุด
    
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
    res.json({ success: true, orderNo: newOrder.order_no });
  } catch (err) {
    res.status(500).json({ success: false, message: 'บันทึกออเดอร์ไม่สำเร็จ' });
  }
});
