const express = require("express");
const multer = require("multer");
const reportControllers = require("../controllers/reportControllers");

const reportRouter = express.Router();

/* ================= SINGLE REPORT ================= */
reportRouter.post("/insertreport", reportControllers.insertReport);

/* ================= CSV UPLOAD ================= */
const upload = multer({ dest: "uploads/" });

reportRouter.post(
  "/uploadreports",
  upload.single("file"),
  reportControllers.uploadReportsCSV
);

/* ================= JOB STATUS ================= */
reportRouter.get(
  "/job-status/:job_id",
  reportControllers.getJobStatus
);

/* ================= DASHBOARD ================= */
reportRouter.get(
  "/dashboard",
  reportControllers.getDashboardData
);

module.exports = reportRouter;
