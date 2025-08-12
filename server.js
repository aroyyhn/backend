const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

// Koneksi ke MySQL
const db = mysql.createConnection({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASS,
  database: process.env.DB_NAME
});

db.connect(err => {
  if (err) throw err;
  console.log('MySQL Connected...');
});

// Routes dasar
app.get('/', (req, res) => {
  res.send('API Peminjaman berjalan!');
});

// Import routes
const siswaRoutes = require('./routes/siswa')(db);
const barangRoutes = require('./routes/barang')(db);
const peminjamanRoutes = require('./routes/peminjaman')(db);

app.use('/api/siswa', siswaRoutes);
app.use('/api/barang', barangRoutes);
app.use('/api/peminjaman', peminjamanRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`🚀 Server running at http://localhost:${PORT}`);
});
