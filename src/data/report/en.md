---
# Diagram alur dan nomor temuannya diatur di sini. Build gagal kalau tidak cocok dengan tabel temuan.
file: sample-report.md
tables: [Check details, Findings table]
levels: { High: high, Medium: mid, Low: low }
flow:
  flag: needs fixing
  token: Order
  alt: Order flow diagram. Login, paid notice, order details, and database are marked as needing a fix.
  steps:
    - { key: login, label: Login, finding: T4, level: mid }
    - { key: buat, label: Create order }
    - { key: bayar, label: Pay }
    - { key: lunas, label: Paid notice, finding: T2, level: high }
    - { key: detail, label: Order details, finding: T1, level: high }
    - { key: dapur, label: Kitchen }
  branch: { from: detail, key: db, label: Database, finding: T3, level: mid }
---

# Pre-launch check report

| App | Sample Cafe, online coffee orders |
| --- | --- |
| Checked | Interface, code, database, server |
| Method | From outside, code reading, and tests on staging |
| Checked by | Senior Software Engineer, Shazia Dev |

## Summary

**Not ready for release.** Two findings must be fixed first, the other three can follow.

## Order flow

<!-- alur -->

## Findings

| No | Finding | Layer | Risk | Fix |
| --- | --- | --- | --- | --- |
| T1 | Customers can open other people's orders | Code | High | Check who owns the order |
| T2 | Paid notices are accepted without a signature | Code | High | Verify the signature |
| T3 | Backups have never been restored as a test | Database | Medium | Test a restore |
| T4 | Login attempts are not limited | Server | Medium | Limit per IP address |
| T5 | Menu photos are too heavy for phones | Interface | Low | Shrink the images |

## T1. Other people's orders can be opened

Change the number in `/orders/1042` to `1043`, and another customer's name and address appear.

```diff
- const order = await db.order.find({ id })
+ const order = await db.order.find({ id, userId: user.id })
```

## Before release

- [ ] T1 and T2 fixed
- [ ] Both findings re-checked
- [x] HTTPS on every page
- [x] No secret keys in the code
