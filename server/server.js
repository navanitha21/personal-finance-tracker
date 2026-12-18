const express = require('express');
const cors = require('cors');

const app = express();

app.use(cors());
app.use(express.json());

let transactions = [];

app.get('/api/transactions', (req, res) => {
  res.json(transactions);
});

app.post('/api/transactions', (req, res) => {
  const transaction = {
    id: Date.now(),
    ...req.body
  };

  transactions.push(transaction);
  res.json(transaction);
});

app.delete('/api/transactions/:id', (req, res) => {
  transactions = transactions.filter(
    item => item.id !== Number(req.params.id)
  );

  res.json({ message: 'Deleted successfully' });
});

app.listen(5000, () => {
  console.log('Server running on port 5000');
});