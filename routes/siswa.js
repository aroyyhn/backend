module.exports = (db) => {
  const express = require("express");
  const router = express.Router();

  // Ambil semua siswa
  router.get("/", (req, res) => {
    db.query("SELECT * FROM siswa", (err, results) => {
      if (err) throw err;
      res.json(results);
    });
  });

  // Ambil siswa by RFID
  router.get("/rfid/:uid", (req, res) => {
    db.query(
      "SELECT * FROM siswa WHERE uid_rfid = ?",
      [req.params.uid],
      (err, results) => {
        if (err) throw err;
        res.json(results[0] || {});
      }
    );
  });

  return router;
};
