const express = require("express");
const fs = require("fs");
const path = require("path");
const app = express();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));


// Read data from JSON file

function readUsers() {
    const data = fs.readFileSync(
        path.join(__dirname, "users.json"),
        "utf8"
    );

    return JSON.parse(data);
}


// Write data to JSON file

function writeUsers(data) {
    fs.writeFileSync(
        path.join(__dirname, "users.json"),
        JSON.stringify(data, null, 2)
    );
}


// Q1: POST /user
// Add a new user

app.post("/user", (req, res) => {

    const { name, age, email } = req.body || {};

    if (
        !name ||
        age === undefined ||
        age === null ||
        age === "" ||
        !email
    ) {
        return res.status(400).json({
            message: "Please provide name, age and email."
        });
    }

    const data = readUsers();

    // Check if email already exists
    for (const id in data.users) {

        if (data.users[id].email === email) {
            return res.json({
                message: "Email already exists."
            });
        }
    }

    // Create new user
    const newId = data.nextId;

    data.users[newId] = {
        id: newId,
        name: name,
        age: Number(age),
        email: email
    };

    data.nextId++;

    writeUsers(data);

    res.json({
        message: "User added successfully."
    });

});


// Q2: PATCH /user/:id
// Update an existing user

app.patch("/user/:id", (req, res) => {

    const data = readUsers();

    const id = req.params.id;

    // Check if user exists
    if (!data.users[id]) {
        return res.json({
            message: "User ID not found."
        });
    }

    const { name, age, email } = req.body || {};

    // Check duplicate email
    if (email !== undefined) {

        for (const userId in data.users) {

            if (
                userId !== id &&
                data.users[userId].email === email
            ) {
                return res.json({
                    message: "Email already exists."
                });
            }
        }
    }

    // Update only provided fields
    if (name !== undefined) {
        data.users[id].name = name;
    }

    if (age !== undefined) {
        data.users[id].age = Number(age);
    }

    if (email !== undefined) {
        data.users[id].email = email;
    }

    writeUsers(data);

    res.json({
        message: "User updated successfully."
    });

});


// Q3: DELETE /user/:id
// Delete user by ID

app.delete(["/user", "/user/:id"], (req, res) => {

    const data = readUsers();

    // Get ID from params or body
    const id = req.params.id || (req.body && req.body.id);

    // Check if user exists
    if (!id || !data.users[id]) {
        return res.json({
            message: "User ID not found."
        });
    }

    // Delete user
    delete data.users[id];

    writeUsers(data);

    res.json({
        message: "User deleted successfully."
    });

});


// Q4: GET /user/getByName
// Search user by name

app.get("/user/getByName", (req, res) => {

    const data = readUsers();

    const name = req.query.name;

    // Search for user
    for (const id in data.users) {

        if (data.users[id].name === name) {

            return res.json(data.users[id]);

        }
    }

    res.json({
        message: "User name not found."
    });

});


// Q5: GET /user
// Get all users

app.get("/user", (req, res) => {

    const data = readUsers();

    let result = "[";
    let first = true;

    for (const id in data.users) {

        if (!first) {
            result += ",";
        }

        result += JSON.stringify(data.users[id]);

        first = false;
    }

    result += "]";

    res.type("json").send(result);

});


// Q6: GET /user/filter
// Filter users by minimum age

app.get("/user/filter", (req, res) => {

    const data = readUsers();

    const minAgeValue = req.query.minAge;
    const minAge = Number(minAgeValue);

    // Validate minimum age
    if (
        minAgeValue === undefined ||
        String(minAgeValue).trim() === "" ||
        !Number.isFinite(minAge) ||
        minAge < 0
    ) {
        return res.status(400).json({
            message: "Please provide a valid minimum age."
        });
    }

    let result = "[";
    let first = true;

    // Search users by minimum age
    for (const id in data.users) {

        if (Number(data.users[id].age) >= minAge) {

            if (!first) {
                result += ",";
            }

            result += JSON.stringify(data.users[id]);

            first = false;
        }
    }

    result += "]";

    if (first) {
        return res.json({
            message: "no user found."
        });
    }

    res.type("json").send(result);

});


// Q7: GET /user/:id
// Get user by ID

app.get("/user/:id", (req, res) => {

    const data = readUsers();

    const id = req.params.id;

    // Check if user exists
    if (!data.users[id]) {
        return res.json({
            message: "User not found."
        });
    }

    res.json(data.users[id]);

});


// Error Handling

app.use((err, req, res, next) => {

    console.error(err);

    res.status(500).json({
        message: "Internal Server Error."
    });

});


// Start Server

app.listen(3000, () => {
    console.log("Server running on port 3000");
});
