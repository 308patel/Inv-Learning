const express = require("express");
const path = require("path");
const app = express();

const PORT = process.env.PORT || 3001;

// 1. Configure Express with EJS
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// In-memory data store for the todos (unique to this backend instance)
let todos = [
  { id: "1", text: "Learn load balancer routing" },
  { id: "2", text: "Inspect X-Served-By headers" }
];

// 2. Health check endpoint (bypasses detail logs to prevent interval poll spam)
app.get("/health", (req, res) => {
  res.sendStatus(200);
});

// 3. Request logging middleware (captures port, method, path, query, and body)
app.use((req, res, next) => {
  console.log(`\n--- [PORT ${PORT}] REQUEST RECEIVED ---`);
  console.log(`Method: ${req.method}`);
  console.log(`Path:   ${req.originalUrl}`);
  if (Object.keys(req.query).length > 0) {
    console.log(`Query:  `, req.query);
  }
  if (req.body && Object.keys(req.body).length > 0) {
    console.log(`Body:   `, req.body);
  }
  console.log(`---------------------------------------\n`);
  next();
});

// 4. View Todos
app.get("/", (req, res) => {
  res.render("todo", { todos, port: PORT });
});

// 5. Add a Todo
app.post("/add", (req, res) => {
  const text = req.body.title;
  if (text) {
    todos.push({
      id: Date.now().toString(),
      text: text.trim()
    });
  }
  res.redirect("/");
});

// 6. Delete a Todo
app.post("/delete/:id", (req, res) => {
  const { id } = req.params;
  todos = todos.filter((t) => t.id !== id);
  res.redirect("/");
});

// 7. Catch-all fallback redirecting to root
app.use((req, res) => {
  res.redirect("/");
});

app.listen(PORT, () => {
  console.log(`Backend server running on http://localhost:${PORT}`);
});
