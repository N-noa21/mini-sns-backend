import express from "express";
import { postsRouter } from "./routes/posts";
import { usersRouter } from "./routes/users";

const app = express();
const port = 3000;

app.use(express.json());

app.get("/health",(_req,res) => {
    res.json({status:"ok"});
});

app.use("/users",usersRouter);
app.use("/posts",postsRouter);

app.listen(port,() => {
    console.log(`Server is running on http://localhost:${port}`);
})
