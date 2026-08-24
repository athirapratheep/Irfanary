import express from "express";
import cors from "cors";
import "dotenv/config";
import { wordsRouter } from "./routes/words.js";

const app = express();
const PORT = process.env.PORT ? Number(process.env.PORT) : 4000;
const ORIGIN = process.env.FRONTEND_ORIGIN ?? "*";

app.use(cors({ origin: ORIGIN }));
app.use(express.json());

app.get("/", (_req, res) => {
  res.json({ status: "ok", service: "irfanary-backend" });
});

app.use("/api/words", wordsRouter);

app.listen(PORT, () => {
  console.log(`Irfanary backend listening on port ${PORT}`);
});
