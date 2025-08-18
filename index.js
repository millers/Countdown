import express from "express";
import { version } from "react";

const app = express();
const PORT = process.env.PORT || 3000;

app.get("/", (req, res) => {
  res.send("Hello, world! Welcome to the Countdown API. got some hook?");
});


app.get("/countdown", (req, res) => {
    const targetDate = req.query.date;
    if (!targetDate) {
        return res.status(400).send("Please provide a target date in the query string.");
    }
    const target = new Date(targetDate);
    if (isNaN(target.getTime())) {
        return res.status(400).send("Invalid date format. Please provide a valid date.");
    }
    const now = new Date();
    const timeDiff = target - now;
    if (timeDiff < 0) {
        return res.status(400).send("The target date is in the past.");
    }
    const days = Math.floor(timeDiff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((timeDiff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((timeDiff % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((timeDiff % (1000 * 60)) / (1000));
    res.json({ days, hours, minutes, seconds, version: 1.0 });
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
})