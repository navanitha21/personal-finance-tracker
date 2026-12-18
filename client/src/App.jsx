import { useState, useEffect } from 'react'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts'
import './App.css'

function getTodayDate() {
  const today = new Date()
  const year = today.getFullYear()
  const month = String(today.getMonth() + 1).padStart(2, '0')
  const day = String(today.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

function App() {
  const [transactions, setTransactions] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem('transactions') || '[]'
      )
    } catch {
      return []
    }
  })

  const [title, setTitle] = useState('')
  const [amount, setAmount] = useState('')
  const [type, setType] = useState('Income')
  const [date, setDate] = useState(getTodayDate())
  const [editingId, setEditingId] = useState(null)

  // Save transactions in localStorage
  useEffect(() => {
    localStorage.setItem(
      'transactions',
      JSON.stringify(transactions)
    )
  }, [transactions])

  // Calculate totals
  const income = transactions
    .filter(item => item.type === 'Income')
    .reduce((total, item) => total + Number(item.amount), 0)

  const expense = transactions
    .filter(item => item.type === 'Expense')
    .reduce((total, item) => total + Number(item.amount), 0)

  const balance = income - expense

  // Current year and month
  const currentYear = new Date().getFullYear()
  const currentMonth = new Date().getMonth()

  // Monthly chart data
  const monthlyData = Array.from({ length: 12 }, (_, index) => {
    const monthNumber = String(index + 1).padStart(2, '0')
    const monthKey = `${currentYear}-${monthNumber}`

    const monthTransactions = transactions.filter(item => {
      if (!item.date) {
        return index === currentMonth
      }
      return item.date.startsWith(monthKey)
    })

    const monthlyIncome = monthTransactions
      .filter(item => item.type === 'Income')
      .reduce((total, item) => total + Number(item.amount), 0)

    const monthlyExpense = monthTransactions
      .filter(item => item.type === 'Expense')
      .reduce((total, item) => total + Number(item.amount), 0)

    return {
      month: new Date(currentYear, index, 1)
        .toLocaleString('en-US', { month: 'short' }),
      income: monthlyIncome,
      expense: monthlyExpense
    }
  })

  // Add or update transaction
  function handleSubmit(e) {
    e.preventDefault()

    if (
      !title.trim() ||
      !amount ||
      Number(amount) <= 0 ||
      !date
    ) {
      alert('Please enter valid details')
      return
    }

    if (editingId) {
      setTransactions(prev =>
        prev.map(item =>
          item.id === editingId
            ? {
                ...item,
                title: title.trim(),
                amount: Number(amount),
                type,
                date
              }
            : item
        )
      )
      alert('Transaction updated successfully!')
    } else {
      const newTransaction = {
        id: crypto.randomUUID(),
        title: title.trim(),
        amount: Number(amount),
        type,
        date
      }

      setTransactions(prev => [...prev, newTransaction])
    }

    resetForm()
  }

  // Reset form
  function resetForm() {
    setTitle('')
    setAmount('')
    setType('Income')
    setDate(getTodayDate())
    setEditingId(null)
  }

  // Edit transaction
  function editTransaction(item) {
    setTitle(item.title)
    setAmount(String(item.amount))
    setType(item.type)
    setDate(item.date || getTodayDate())
    setEditingId(item.id)

    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    })
  }

  // Delete transaction
  function deleteTransaction(id) {
    setTransactions(prev =>
      prev.filter(item => item.id !== id)
    )

    if (editingId === id) {
      resetForm()
    }
  }

  return (
    <div className="app">
      <h1>Personal Finance Tracker</h1>
      <p>Manage your money smartly!</p>

      {/* Summary Cards */}
      <div className="summary">
        <div className="card">
          <h3>Total Balance</h3>
          <h2>₹{balance.toFixed(2)}</h2>
        </div>

        <div className="card">
          <h3>Total Income</h3>
          <h2>₹{income.toFixed(2)}</h2>
        </div>

        <div className="card">
          <h3>Total Expense</h3>
          <h2>₹{expense.toFixed(2)}</h2>
        </div>
      </div>

      {/* Add / Edit Transaction */}
      <div className="form-section">
        <h2>
          {editingId ? 'Edit Transaction' : 'Add Transaction'}
        </h2>

        <form onSubmit={handleSubmit}>
          <input
            type="text"
            placeholder="Enter description"
            value={title}
            onChange={e => setTitle(e.target.value)}
            required
          />

          <input
            type="number"
            placeholder="Enter amount"
            value={amount}
            onChange={e => setAmount(e.target.value)}
            min="0.01"
            step="0.01"
            required
          />

          <select
            value={type}
            onChange={e => setType(e.target.value)}
          >
            <option value="Income">Income</option>
            <option value="Expense">Expense</option>
          </select>

          <input
            type="date"
            value={date}
            onChange={e => setDate(e.target.value)}
            required
          />

          <button type="submit">
            {editingId ? 'Save Changes' : 'Add Transaction'}
          </button>

          {editingId && (
            <button
              type="button"
              onClick={resetForm}
            >
              Cancel Edit
            </button>
          )}
        </form>
      </div>

      {/* Monthly Income and Expense Chart */}
      <div className="history chart-section">
        <h2>Monthly Income & Expense</h2>

        <ResponsiveContainer width="100%" height={320}>
          <BarChart
            data={monthlyData}
            margin={{
              top: 15,
              right: 15,
              left: 5,
              bottom: 5
            }}
          >
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" />
            <YAxis />

            <Tooltip
              formatter={value =>
                `₹${Number(value).toFixed(2)}`
              }
            />

            <Legend />

            <Bar
              dataKey="income"
              name="Income"
              fill="#16a34a"
              radius={[5, 5, 0, 0]}
            />

            <Bar
              dataKey="expense"
              name="Expense"
              fill="#dc2626"
              radius={[5, 5, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Transaction History */}
      <div className="history">
        <h2>Transaction History</h2>

        {transactions.length === 0 ? (
          <p>No transactions yet.</p>
        ) : (
          transactions.map(item => (
            <div
              className="transaction"
              key={item.id}
            >
              <span>
                {item.title}

                {item.date && (
                  <small className="transaction-date">
                    {item.date}
                  </small>
                )}
              </span>

              <span
                className={
                  item.type === 'Income' ? 'income' : 'expense'
                }
              >
                {item.type === 'Income' ? '+' : '-'}
                ₹{Number(item.amount).toFixed(2)}
              </span>

              <button
                type="button"
                onClick={() => editTransaction(item)}
              >
                Edit
              </button>

              <button
                type="button"
                onClick={() => deleteTransaction(item.id)}
              >
                Delete
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  )
}

export default App