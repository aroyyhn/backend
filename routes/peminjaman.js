const express = require("express");

module.exports = (db) => {
  const router = express.Router();

  // GET semua peminjaman
  router.get("/", (req, res) => {
    const sql = `
      SELECT p.id_peminjaman, s.nama AS siswa, b.nama_barang AS barang, p.tanggal_pinjam, p.tanggal_kembali, p.status
      FROM peminjaman p
      JOIN siswa s ON p.id_siswa = s.id_siswa
      JOIN barang b ON p.id_barang = b.id_barang
    `;
    db.query(sql, (err, results) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json(results);
    });
  });

  // POST buat peminjaman baru
  router.post("/", (req, res) => {
    const { id_siswa, id_barang, tanggal_pinjam } = req.body;

    // cek status barang
    db.query(
      "SELECT status FROM barang WHERE id_barang = ?",
      [id_barang],
      (err, barang) => {
        if (err) return res.status(500).json({ error: err.message });
        if (!barang.length || barang[0].status !== "Tersedia") {
          return res.status(400).json({ error: "Barang tidak tersedia" });
        }

        // insert peminjaman
        db.query(
          "INSERT INTO peminjaman (id_siswa, id_barang, tanggal_pinjam, status) VALUES (?, ?, ?, ?)",
          [id_siswa, id_barang, tanggal_pinjam, "Dipinjam"],
          (err, result) => {
            if (err) return res.status(500).json({ error: err.message });

            // update status barang
            db.query("UPDATE barang SET status = ? WHERE id_barang = ?", [
              "Dipinjam",
              id_barang,
            ]);
            res.status(201).json({ id: result.insertId, ...req.body });
          }
        );
      }
    );
  });

  // PUT kembalikan barang
  router.put("/:id/kembali", (req, res) => {
    const id = req.params.id;

    // ambil id_barang
    db.query(
      "SELECT id_barang FROM peminjaman WHERE id_peminjaman = ?",
      [id],
      (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        if (!rows.length)
          return res.status(404).json({ error: "Peminjaman tidak ditemukan" });

        const id_barang = rows[0].id_barang;

        // update peminjaman
        db.query(
          "UPDATE peminjaman SET status = ?, tanggal_kembali = NOW() WHERE id_peminjaman = ?",
          ["Dikembalikan", id]
        );

        // update barang
        db.query("UPDATE barang SET status = ? WHERE id_barang = ?", [
          "Tersedia",
          id_barang,
        ]);

        res.json({ message: "Barang dikembalikan" });
      }
    );
  });

  return router;
};
