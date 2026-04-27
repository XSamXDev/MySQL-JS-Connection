const express = require('express');
const db = require('./db');

const app = express();
app.use(express.json());

//    CREATE

app.post('/users', (req, res) => {
    const { id, name, email, job } = req.body;

    if (!name || !email || !id || !job) {
        return res.status(400).send('Name and email required');
    }

    const sql = 'INSERT INTO users (id, name, email,job) VALUES (?,?,?,?)';
    db.query(sql, [id, name, email, job], (err, result) => {
        if (err) {
            return res.status(500).send(err);
        }
        res.send({ message: 'User created', id: id });
    });
});


//    READ (ALL)
app.get('/users', (req, res) => {
    db.query('SELECT * FROM users', (err, result) => {
        if (err) return res.status(500).send(err);
        res.send(result);
    });
});

//    READ (ONE)

app.get('/users/:id', (req, res) => {
    const id = req.params.id;

    db.query('SELECT * FROM users WHERE id = ?', [id], (err, result) => {
        if (err) return res.status(500).send(err);

        if (result.length === 0) {
            return res.status(404).send('User not found');
        }

        res.send(result[0]);
    });
});


//    UPDATE
app.put('/users/:id', (req, res) => {
    const oldId = req.params.id;
    const { id: newID, name, email, job } = req.body;

    const sql = `UPDATE users 
        SET id = ?, name = ?, email = ?, job= ? 
        WHERE id = ?`;

    db.query(sql, [newID, name, email, job, oldId], (err, result) => {
        if (err) return res.status(500).send(err);

        if (result.affectedRows === 0) {
            return res.status(404).send('User not found');
        }

        res.send('User updated');
    });
});


//    PATCH
app.patch('/users/:id', (req, res) => {
    const id = req.params.id;
    const { name, email, job } = req.body;

    let fields = [];
    let values = [];

    if (name !== undefined) {
        fields.push('name = ?');
        values.push(name);
    }

    if (email !== undefined) {
        fields.push('email = ?');
        values.push(email);
    }

    if (job !== undefined) {
        fields.push('job = ?');
        values.push(job);
    }

    if (fields.length === 0) {
        return res.status(400).send('No fields to update');
    }

    const sql = `UPDATE users SET ${fields.join(', ')} WHERE id = ?`;
    values.push(id);

    db.query(sql, values, (err, result) => {
        if (err) return res.status(500).send(err);

        if (result.affectedRows === 0) {
            return res.status(404).send('User not found');
        }

        res.send('User updated');
    });
});


//    DELETE
app.delete('/users/:id', (req, res) => {
    const id = req.params.id;

    db.query('DELETE FROM users WHERE id = ?', [id], (err, result) => {
        if (err) return res.status(500).send(err);

        if (result.affectedRows === 0) {
            return res.status(404).send('User not found');
        }

        res.send('User deleted');
    });
});


//    SERVER
app.listen(`${process.env.port}`, () => {
    console.log(`Server running on port ${process.env.port}`);
});