import express from "express";
import { postsRouter } from "./routes/posts";
import { authRouter } from "./routes/auth";

const app = express();
const port = 3000;

app.use(express.json());

app.get("/health",(_req,res) => {
    res.json({status:"ok"});
});

app.use("/posts",postsRouter);
app.use("/auth",authRouter);

app.listen(port,() => {
    console.log(`Server is running on http://localhost:${port}`);
})
