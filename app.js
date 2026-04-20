// setup
require("dotenv").config();
const express = require("express");
const app = express();

// middlewares
app.use(express.json());

const logger = (req, res, next) => {
    console.log(
        `${req.method}:${req.url}`
    );

    next()
}
let i = 0;
const rateLimiter = (req, res, next) => {
    i++;

    if(i>=3) {
        return res.status(409).json(
            "Too Many Requests"
        )
    }

    next();
}
const role = (val) => {
    return (req, res, next) => {
        if(val === "admin") {
            return next();
        }
        return res.status(401).json("ERROR")
    }
}

/* app.use(logger) */
/* app.use(rateLimiter); */
/* app.use(role("admin")) */

// fake database 
let users = require("./data");

// apis / endpoints / routes

// CRUDS => Create, Read (All, By Id (one)), Update, Delete, Search

// Read All
app.get("/api/v1/users",(req, res) => {
    res.status(200).json({
        message: "Get All Users Successfully",
        data: users
    })
});
// Search
app.get("/api/v1/users/filter", (req, res) => {
    const name = req.query.name;

    if(!name) {
        return res.status(400).json({
            message: "Wrong Input",
            data: null
        })
    }

    const data = users.filter(e => e.name.includes(name));

    res.status(200).json({
        message: "Get All Filtered Users Successfully",
        data
    })
});
// Statitsics (Avg)
app.get("/api/v1/users/statitsics", (req, res) => {
    const avg = users.reduce((a, b) => a + b.age,0) / users.length;

    res.status(200).json({
        message: "Get Avg Age To All Users",
        data: avg
    })
})
// Read By ID
app.get("/api/v1/users/:id", (req, res) => {
    const id = +req.params.id; 
    const user = users.find(e => e.id === id);

    if(!user) {
        return res.status(404).json({
            message: "This User Does not Exist",
            data: null
        })
    }

    res.status(200).json({
        message: "Get User By ID Successfully",
        data: user
    })
});
// Create
app.post("/api/v1/users", (req, res) => {
    const { name, age } = req.body;

    const data = {
        id: new Date().getTime(), name, age
    }

    users.push(data);

    res.status(201).json({
        message: "Added New User Successfully",
        data
    })
});
// Update
app.put("/api/v1/users/:id", (req, res) => {
    const id = +req.params.id;
    const user = users.find(e => e.id === id);

    if(!user) {
        return res.status(404).json({
            message: "This User Does not Exist",
            data: null
        })
    }

    const { name, age } = req.body;

    user.name = name;
    user.age = age;

    res.status(201).json({
        message: "Updated User Successfully",
        data: user
    })
});
// Delete
app.delete("/api/v1/users/:id", (req, res) => {
    const id = +req.params.id;
    
    users = users.filter(e => e.id !== id);

    res.status(201).json({
        message: "Deleted User Successfully",
        data: null
    })
});

// listen
const PORT = process.env.PORT;
app.listen(PORT, () => {
    console.log(`Server is running successfully ${PORT}`);
})