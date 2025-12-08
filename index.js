import express from "express";
import { initDB, createDate,  getDate } from './db.js'; 

const app = express();
const PORT = process.env.PORT || 3000;

await initDB();



app.get("/", (req, res) => {
  res.send("Hello, world! Welcome to the Countdown API. got some hook?");
});


const dateDiff = (targetDate) => {
    console.log("Calculating date difference for target date:", targetDate);
    const now = new Date();
    const target = new Date(targetDate);
    const timeDiff = target - now;
    if (timeDiff < 0) {
        return null;
    }
    const days = Math.floor(timeDiff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((timeDiff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((timeDiff % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((timeDiff % (1000 * 60)) / (1000));
    return { days, hours, minutes, seconds };
}


app.get("/countdown", (req, res) => {
    const targetDate = req.query.date;
    if (!targetDate) {
        return res.status(400).send("Please provide a target date in the query string.");
    }
    const target = new Date(targetDate);
    if (isNaN(target.getTime())) {
        return res.status(400).send("Invalid date format. Please provide a valid date.");
    }
    // const now = new Date();
    // const timeDiff = target - now;
    // if (timeDiff < 0) {
    //     return res.status(400).send("The target date is in the past.");
    // }
    // const days = Math.floor(timeDiff / (1000 * 60 * 60 * 24));
    // const hours = Math.floor((timeDiff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    // const minutes = Math.floor((timeDiff % (1000 * 60 * 60)) / (1000 * 60));
    // const seconds = Math.floor((timeDiff % (1000 * 60)) / (1000));
    // res.json({ days, hours, minutes, seconds });

    return res.json(dateDiff(targetDate));
});

app.get("/date/:key", async (req, res) => {
    const key = req.params.key;  
    if (!key) {
        return res.status(400).send("Please provide a key in the query string.");
    } 
    try {
        const dates = await getDate(key);
        if (dates.length === 0) {
            return res.status(404).send("No dates found for the provided key.");
        }
        console.log(dates);
        return res.json(dateDiff(dates[0].target_date));
    } catch (error) {
        res.status(500).send("Internal Server Error");
    } 
});

app.post("/date", express.json(), async (req, res) => {
    const { key, target_date } = req.body;
    if (!key || !target_date) {
        return res.status(400).send("Please provide both key and target_date in the request body.");
    }
    try {
        const newDate = await createDate(key, target_date);
        return res.json(dateDiff(newDate.target_date));
    } catch (error) {
        if (error.code.includes("SQLITE_CONSTRAINT")) {
            return res.status(400).send("A date with the provided key already exists.");
        }
        res.status(500).send("Internal Server Error");
        console.error(error);
    }
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
})
 