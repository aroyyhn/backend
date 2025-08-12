const express = require("express");

module.exports = (db) => {
  const router = express.Router();

  // GET semua barang
  router.get("/", (req, res) => {
    const { status } = req.query;
    let sql = "SELECT * FROM barang";
    const values = [];

    if (status) {
      sql += " WHERE status = ?";
      values.push(status);
    }

    db.query(sql, values, (err, results) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json(results);
    });
  });

  // POST tambah barang
  router.post("/", (req, res) => {
    const { kode_barang, nama_barang, kategori, status, penanggung_jawab } =
      req.body;
    db.query(
      "INSERT INTO barang (kode_barang, nama_barang, kategori, status, penanggung_jawab) VALUES (?, ?, ?, ?, ?)",
      [
        kode_barang,
        nama_barang,
        kategori,
        status || "Tersedia",
        penanggung_jawab,
      ],
      (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        res.status(201).json({ id: result.insertId, ...req.body });
      }
    );
  });

  return router;
};
