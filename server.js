const express = require("express");
const path = require("path");
const { MongoClient } = require("mongodb");

const app = express();
const PORT = 3000;

// MongoDB information

const uri =
  "mongodb+srv://tamirpoindexter_db_user:Grapebucotemy67@cluster0.tag0hsz.mongodb.net/";
const dbName = "Stock";

app.use(express.static("public"));

const client = new MongoClient(uri);

app.get("/process", async (req, res) => {
  try {
    await client.connect();

    const database = client.db(dbName);
    const collection = database.collection("PublicCompanies");

    const searchTerm = req.query.searchTerm;
    const searchType = req.query.searchType;

    let query;

    // Search by ticker
    if (searchType === "ticker") {
      query = {
        ticker: {
          $regex: searchTerm,
          $options: "i",
        },
      };
    }
    // Search by company name
    else {
      query = {
        companyName: {
          $regex: searchTerm,
          $options: "i",
        },
      };
    }

    const results = await collection.find(query).toArray();

    // Display in console
    console.log("Matching Companies:");

    results.forEach((company) => {
      console.log(company.companyName, company.ticker, company.stockPrice);
    });

    // Build webpage output
    let output = `
            <html>
            <head>
                <title>Search Results</title>
            </head>
            <body>

            <h1>Search Results</h1>
        `;

    if (results.length === 0) {
      output += "<p>No matching companies found.</p>";
    } else {
      results.forEach((company) => {
        output += `
                    <p>
                        <strong>Company:</strong> ${company.companyName}<br>
                        <strong>Ticker:</strong> ${company.ticker}<br>
                        <strong>Stock Price:</strong> $${company.stockPrice}
                    </p>
                    <hr>
                `;
      });
    }

    output += `
            <a href="/">Return Home</a>
            </body>
            </html>
        `;

    res.send(output);
  } catch (err) {
    console.error(err);
    res.send("Database Error");
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
