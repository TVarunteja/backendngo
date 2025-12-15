const Report = require("../models/Report");
const Job = require("../models/Job");
const fs = require("fs");
const csv = require("csv-parser");
const { v4: uuidv4 } = require("uuid");

/* ================= INSERT SINGLE REPORT ================= */

const insertReport = async (request, response) => {
  try {
    const input = request.body;
    const { ngo_id, month } = input;

    if (!ngo_id || !month) {
      return response
        .status(400)
        .send("NGO ID and Month are required");
    }

    // ✅ Idempotency check
    const existingReport = await Report.findOne({ ngo_id, month });

    if (existingReport) {
      return response
        .status(400)
        .send("Report already exists for this NGO and month");
    }

    const report = new Report(input);
    await report.save();

    response.status(201).send("Report submitted successfully");
  } catch (e) {
    if (e.code === 11000) {
      response
        .status(400)
        .send("Duplicate report for the same NGO and month");
    } else {
      response.status(500).send(e.message);
    }
  }
};

/* ================= CSV UPLOAD (ASYNC) ================= */

const uploadReportsCSV = async (request, response) => {
  try {
    const job_id = uuidv4();

    await Job.create({
      job_id,
      status: "processing",
      total: 0,
      processed: 0,
      success: 0,
      failed: 0,
      errors: [],
    });

    response.status(200).json({ job_id });

    const rows = [];

    fs.createReadStream(request.file.path)
      .pipe(csv())
      .on("data", (row) => rows.push(row))
      .on("end", async () => {
        const job = await Job.findOne({ job_id });
        job.total = rows.length;

        for (const row of rows) {
          try {
            await Report.updateOne(
              { ngo_id: row.ngo_id, month: row.month },
              {
                $set: {
                  people_helped: Number(row.people_helped),
                  events_conducted: Number(row.events_conducted),
                  funds_utilized: Number(row.funds_utilized),
                },
              },
              { upsert: true }
            );

            job.success++;
          } catch (err) {
            job.failed++;
            job.errors.push(`Failed row: ${JSON.stringify(row)}`);
          }

          job.processed++;
          await job.save();
        }

        job.status = "completed";
        await job.save();
        fs.unlinkSync(request.file.path);
      });
  } catch (e) {
    response.status(500).send(e.message);
  }
};

/* ================= JOB STATUS ================= */

const getJobStatus = async (request, response) => {
  try {
    const job = await Job.findOne({ job_id: request.params.job_id });

    if (!job) {
      return response.status(404).send("Job not found");
    }

    response.json(job);
  } catch (e) {
    response.status(500).send(e.message);
  }
};

/* ================= DASHBOARD ================= */

const getDashboardData = async (request, response) => {
  try {
    const { month } = request.query;

    if (!month) {
      return response.status(400).send("Month is required");
    }

    const result = await Report.aggregate([
      { $match: { month } },
      {
        $group: {
          _id: null,
          ngos: { $sum: 1 },
          people: { $sum: "$people_helped" },
          events: { $sum: "$events_conducted" },
          funds: { $sum: "$funds_utilized" },
        },
      },
    ]);

    response.json(
      result[0] || { ngos: 0, people: 0, events: 0, funds: 0 }
    );
  } catch (e) {
    response.status(500).send(e.message);
  }
};

module.exports = {
  insertReport,
  uploadReportsCSV,
  getJobStatus,
  getDashboardData,
};
