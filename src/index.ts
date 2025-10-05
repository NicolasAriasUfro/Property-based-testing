import express, { Request, Response } from "express";
import bodyParser from "body-parser";
import { randomUUID } from "crypto";

const app = express();
app.use(bodyParser.json());

// ====== In-memory "DB" ======
interface User {
    id: string;
    name: string;
    email: string;
    password: string;
}
const users: Map<string, User> = new Map();

// ====== CRUD ======
// Create
app.post("/users", (req: Request, res: Response) => {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
        return res.status(400).json({ error: "name, email, password required" });
    }

    const id = randomUUID();
    const user: User = { id, name, email, password };
    users.set(id, user);

    res.status(201).json(user);
});

// Read by ID
app.get("/users/:id", (req: Request, res: Response) => {
    const user = users.get(req.params.id);
    if (!user) return res.status(404).json({ error: "User not found" });
    res.json(user);
});

// Update
app.put("/users/:id", (req: Request, res: Response) => {
    const user = users.get(req.params.id);
    if (!user) return res.status(404).json({ error: "User not found" });

    const { name, email, password } = req.body;
    const updated: User = {
        ...user,
        name: name ?? user.name,
        email: email ?? user.email,
        password: password ?? user.password,
    };

    users.set(req.params.id, updated);
    res.json(updated);
});

// Delete
app.delete("/users/:id", (req: Request, res: Response) => {
    if (!users.has(req.params.id)) {
        return res.status(404).json({ error: "User not found" });
    }
    users.delete(req.params.id);
    res.status(204).send();
});

app.post('/reset', (req: Request, res: Response) => {
    users.clear();
    res.status(200).send({ message: 'Database reset' });
})

// ====== Start ======
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
});
