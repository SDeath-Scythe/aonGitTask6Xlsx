const express = require("express");
const dotenv = require("dotenv");
const multer = require("multer");
const XLSX = require("xlsx");
const { PrismaClient } = require("./generated/prisma");

dotenv.config();
const PORT = process.env.PORT || 3000;
const app = express();
const prisma = new PrismaClient();

// Configure multer for file upload
const upload = multer({ dest: "uploads/" });

app.use(express.json());

app.get("/", (req, res) => {
        res.json({ message: "Server is live..." });
});

// Upload Excel and import customers
app.post("/upload", upload.single("file"), async (req, res) => {
        try {
                if (!req.file) {
                        return res.status(400).json({ 
                                success: false, 
                                error: "No file uploaded" 
                        });
                }

                // Read the Excel file
                const workbook = XLSX.readFile(req.file.path);
                const sheetName = workbook.SheetNames[0];
                const worksheet = workbook.Sheets[sheetName];
                const data = XLSX.utils.sheet_to_json(worksheet);

                // Insert customers into database
                const imported = [];
                const errors = [];

                for (const row of data) {
                        try {
                                const customer = await prisma.customer.create({
                                        data: {
                                                fullname: row.fullname || row.Fullname,
                                                email: row.email || row.Email,
                                                phone: row.phone || row.Phone || null,
                                                city: row.city || row.City || null,
                                        }
                                });
                                imported.push(customer);
                        } catch (error) {
                                errors.push({ row, error: error.message });
                        }
                }

                // Clean up uploaded file
                const fs = require("fs");
                fs.unlinkSync(req.file.path);

                res.json({
                        success: true,
                        imported: imported.length,
                        failed: errors.length,
                        data: imported,
                        errors
                });
        } catch (error) {
                res.status(500).json({ 
                        success: false, 
                        error: error.message 
                });
        }
});

app.get("/customers", async (req, res) => {
        try {
                const customers = await prisma.customer.findMany();
                res.json({ success: true, data: customers });
        } catch (error) {
                res.status(500).json({ 
                        success: false, 
                        error: error.message 
                });
        }
});


// Only start server in local development (not on Vercel)
if (process.env.NODE_ENV !== 'production') {
        app.listen(PORT, () => {
                console.log(`Server running on http://localhost:${PORT}`);
        });
}

// Export for Vercel
module.exports = app;

//step1 : npm i @prisma/client
//step2 : npm i prisma -D
//step3 : npx prisma init --datasource-provider postgresql
//step4 : get tables form chatgpt to put them on prisma/schema.prisma
//step5 : npx prisma db push
//optional : npx prisma studio

