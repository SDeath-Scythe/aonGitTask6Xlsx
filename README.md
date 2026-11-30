# Excel Customer Importer API

Upload an Excel sheet of customers and import every row into PostgreSQL in one request. The API reports how many rows were imported and which ones failed and why (for example, a duplicate email). Built with **Express 5**, **Multer**, **SheetJS (xlsx)** and **Prisma**, and deployable to **Vercel**.

> Practice project from my backend training (Aon, Task 6).

## Features

- `POST /upload` accepts an `.xlsx` file (multipart field `file`)
- Reads the first sheet and maps the columns `fullname`, `email`, `phone`, `city` (lowercase or capitalised headers both work)
- Imports row by row, collecting per-row errors instead of failing the whole file
- `GET /customers` lists everything imported so far
- In-memory uploads (no disk writes), so it runs on serverless platforms

## Tech stack

Node.js · Express 5 · Multer · SheetJS (xlsx) · Prisma ORM · PostgreSQL · Vercel

## Getting started

```bash
git clone https://github.com/SDeath-Scythe/aonGitTask6Xlsx.git
cd aonGitTask6Xlsx
npm install          # also runs prisma generate
```

Create a `.env` file:

```env
DATABASE_URL=postgresql://user:password@localhost:5432/customers
PORT=3000
```

Create the table and run:

```bash
npx prisma db push
node index.js
```

## Usage

Prepare a sheet like this:

| fullname | email | phone | city |
| --- | --- | --- | --- |
| Ali Hassan | ali@example.com | 07701234567 | Baghdad |

Upload it:

```bash
curl -F "file=@customers.xlsx" http://localhost:3000/upload
```

Response:

```json
{
  "success": true,
  "imported": 1,
  "failed": 0,
  "data": [ { "id": 1, "fullname": "Ali Hassan", "email": "ali@example.com" } ],
  "errors": []
}
```

## API

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/` | Health check |
| POST | `/upload` | Import customers from an Excel file |
| GET | `/customers` | List imported customers |
