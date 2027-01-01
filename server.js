const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const { DatabaseSync } = require("node:sqlite");

const db = new DatabaseSync("portfolio.db");

db.exec(`
    CREATE TABLE IF NOT EXISTS messages (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT NOT NULL,
        message TEXT NOT NULL
    )
`);

const files = {
    "/": ["index.html", "text/html"],
    "/style.css": ["style.css", "text/css"],
    "/script.js": ["script.js", "text/javascript"],
    "/photo.jpeg": ["photo.jpeg", "image/jpeg"],
    "/resume.pdf": ["resume.pdf", "application/pdf"]
};

// Certificate files displayed by the portfolio.
for (const name of [
    "ai-foundations.png", "microsoft-agents.pdf", "cynohub-python.pdf",
    "codechef-stacks.pdf", "codechef-linked-lists.pdf", "codechef-java.pdf",
    "codechef-python.pdf", "microsoft-copilot.pdf"
]) {
    const type = name.endsWith(".png") ? "image/png" : "application/pdf";
    files["/certificates/" + name] = ["certificates/" + name, type];
}

const server = http.createServer(async (req, res) => {
    if (req.url === "/api/contact" && req.method === "POST") {
        let body = "";

        try {
            for await (const chunk of req) {
                body += chunk;

                if (body.length > 12000) {
                    res.writeHead(413);
                    return res.end("Message too large");
                }
            }

            const data = JSON.parse(body);
            const name = String(data.name || "").trim();
            const email = String(data.email || "").trim();
            const message = String(data.message || "").trim();

            if (!name || name.length > 100 ||
                !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
                email.length > 254 ||
                !message || message.length > 2000) {
                res.writeHead(400);
                return res.end("Invalid details");
            }

            db.prepare(`
                INSERT INTO messages (name, email, message)
                VALUES (?, ?, ?)
            `).run(name, email, message);

            res.writeHead(201, {
                "Content-Type": "application/json"
            });

            return res.end(JSON.stringify({ ok: true }));
        } catch {
            res.writeHead(400);
            return res.end("Unable to save message");
        }
    }

    const file = files[req.url];

    if (req.method !== "GET" || !file) {
        res.writeHead(404);
        return res.end("Not found");
    }

    fs.readFile(path.join(__dirname, file[0]), (error, content) => {
        if (error) {
            res.writeHead(404);
            return res.end("File not found");
        }

        res.writeHead(200, { "Content-Type": file[1] });
        res.end(content);
    });
});

server.listen(3000, "127.0.0.1", () => {
    console.log("Open http://127.0.0.1:3000");
});