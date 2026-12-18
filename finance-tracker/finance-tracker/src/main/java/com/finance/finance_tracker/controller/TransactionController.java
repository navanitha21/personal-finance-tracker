package com.finance.finance_tracker.controller;

import com.finance.finance_tracker.model.Transaction;
import org.springframework.web.bind.annotation.*;
import java.util.*;

@RestController
@RequestMapping("/api/transactions")
@CrossOrigin(origins = "*")
public class TransactionController {

    private final List<Transaction> transactions = new ArrayList<>();

    @GetMapping
    public List<Transaction> getTransactions() {
        return transactions;
    }

    @GetMapping("/test")
    public String test() {
        return "Controller Working!";
    }

    @PostMapping
    public Transaction addTransaction(
            @RequestBody Transaction transaction) {

        transaction.setId(System.currentTimeMillis());
        transactions.add(transaction);

        return transaction;
    }

    @DeleteMapping("/{id}")
    public String deleteTransaction(@PathVariable Long id) {

        boolean removed = transactions.removeIf(
            t -> t.getId().equals(id)
        );

        return removed
            ? "Deleted successfully"
            : "Transaction not found";
    }
}