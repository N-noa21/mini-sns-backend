import express from "express";
import { before } from "node:test";

const app = express();
const port = 3000;

app.use(express.json());;

type Post = {
    id: number;
    content: string;
    createdAt: string;
};

let posts: Post[] = [
    {
    id: 1,
    content: "Hello mini SNS!",
    createdAt: new Date().toISOString(),
    },
];

let nextId = 2;

app.get("/health",(req,res) => {
    res.json({status:"ok"});
});

app.get("/posts",(req,res) => {
    res.json(posts);
});

app.post("/posts",(req,res) => {
    const {content} = req.body;

    if (typeof content != "string" || content.trim() == "") {
        return res.status(400).json({
            message:"content is required",
        });
    }

    const post: Post = {
        id: nextId,
        content,
        createdAt: new Date().toISOString(),
    };

    posts.push(post);
    nextId += 1;
 
    res.status(201).json(post);
});

app.delete("/posts/:id",(req,res) => {
    const id = Number(req.params.id);

    const beforeLength = posts.length;
    posts = posts.filter((post) => post.id !== id);
    
    if (posts.length === beforeLength) {
        return res.status(404).json({
            message: "post not found",
        });
    }
    res.status(204).send();
});

app.listen(port, () => {
    console.log(`Server is running on http://localhost:${port}`);
});