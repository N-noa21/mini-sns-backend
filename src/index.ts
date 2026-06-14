import express from "express";
import { postsRouter } from "./routes/posts";
import { authRouter } from "./routes/auth";
import { commentsRouter } from "./routes/comments";
import { usersRouter } from "./routes/users";
import { timelineRouter } from "./routes/timeline";

const app = express();
const port = 3000;

app.use(express.json());

app.get("/health",(_req,res) => {
    res.json({status:"ok"});
});

app.use("/posts",postsRouter);
app.use("/auth",authRouter);
app.use("/comments",commentsRouter);
app.use("/users",usersRouter);
app.use("/timeline", timelineRouter);

app.listen(port,() => {
    console.log(`Server is running on http://localhost:${port}`);
})
