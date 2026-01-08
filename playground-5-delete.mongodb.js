/* =========================================================
   PLAYGROUND 5: DELETE & SOFT DELETE PATTERNS
   =========================================================
   GOAL:
   - Master deleteOne, deleteMany
   - Understand safe vs dangerous deletes
   - Practice soft-delete patterns
   - Learn cleanup & maintenance deletes
   ========================================================= */

use("Sampledb");

/* =========================
   1. BASIC DELETE
   ========================= */

// TODO [ ] Delete ONE order by _id
db.orders.deleteOne({
  _id: ObjectId("000000000000000000000000")
})

// TODO [ ] Delete ONE cancelled order (first match only)
db.orders.deleteOne({
  status: "cancelled"
})

// ⚠ Interview note:
// deleteOne deletes ONLY the first matched document


/* =========================
   2. DELETE MANY
   ========================= */

// TODO [ ] Delete ALL cancelled orders
db.orders.deleteMany({
  status: "cancelled"
})

// TODO [ ] Delete orders with total < 50
db.orders.deleteMany({
  total: { $lt: 50 }
})

// TODO [ ] Delete orders without items
db.orders.deleteMany({
  items: { $size: 0 }
})


/* =========================
   3. CONDITIONAL / SAFE DELETES
   ========================= */

// TODO [ ] Preview orders older than a date BEFORE deleting
db.orders.find({
  createdAt: { $lt: ISODate("2024-01-01") }
})

// TODO [ ] Delete orders older than a date
db.orders.deleteMany({
  createdAt: { $lt: ISODate("2024-01-01") }
})

// TODO [ ] Delete orders missing critical fields
db.orders.deleteMany({
  $or: [
    { userId: { $exists: false } },
    { total: { $exists: false } }
  ]
})


/* =========================
   4. ARRAY-BASED DELETE CONDITIONS
   ========================= */

// TODO [ ] Delete orders containing product 'Pen'
db.orders.deleteMany({
  "items.product": "Pen"
})

// TODO [ ] Delete orders where ANY item has qty <= 0
db.orders.deleteMany({
  items: { $elemMatch: { qty: { $lte: 0 } } }
})

// TODO [ ] Delete orders with MORE than 10 items
db.orders.deleteMany({
  "items.10": { $exists: true }
})


/* =========================
   5. SOFT DELETE (REAL-WORLD)
   ========================= */

// TODO [ ] Soft delete an order (mark as deleted)
db.orders.updateOne(
  { _id: ObjectId("000000000000000000000000") },
  {
    $set: {
      isDeleted: true,
      deletedAt: new Date()
    }
  }
)

// TODO [ ] Fetch only ACTIVE (non-deleted) orders
db.orders.find({
  $or: [
    { isDeleted: { $exists: false } },
    { isDeleted: false }
  ]
})

// TODO [ ] Exclude soft-deleted orders globally (API pattern)
db.orders.find({ isDeleted: { $ne: true } })


/* =========================
   6. HARD DELETE AFTER SOFT DELETE
   ========================= */

// TODO [ ] Permanently delete soft-deleted orders older than 30 days
db.orders.deleteMany({
  isDeleted: true,
  deletedAt: {
    $lt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
  }
})


/* =========================
   7. CLEANUP / MAINTENANCE DELETES
   ========================= */

// TODO [ ] Delete test users’ orders
db.orders.deleteMany({
  userId: { $regex: /^test/i }
})

// TODO [ ] Delete duplicate orders by same user with same total
// (Manual verification needed before running!)
db.orders.find({
  userId: "user1",
  total: 500
})

// TODO [ ] Delete orders marked as reviewed AND cancelled
db.orders.deleteMany({
  status: "cancelled",
  reviewed: true
})


/* =========================
   8. DELETE WITH LIMITATION STRATEGY
   ========================= */

// TODO [ ] Delete only first 5 matching orders (manual batching)
db.orders.find({ status: "pending" }).limit(5)

// Copy _ids manually, then:
db.orders.deleteMany({
  _id: {
    $in: [
      ObjectId("000000000000000000000001"),
      ObjectId("000000000000000000000002")
    ]
  }
})


/* =========================
   9. RESULT & SAFETY CHECKS
   ========================= */

// TODO [ ] Check delete result object
const result = db.orders.deleteMany({ status: "obsolete" })
print("Deleted count:", result.deletedCount)

// TODO [ ] Ensure collection still exists
db.orders.countDocuments()


/* =========================
   10. INTERVIEW TRAPS
   ========================= */

// TODO [ ] What happens if filter is {} ?
db.orders.deleteMany({})   // ⚠ DELETES EVERYTHING

// TODO [ ] Why deleteMany({}) is dangerous?
// TODO [ ] Why soft delete is preferred in production?
// TODO [ ] Difference between deleteOne vs findOneAndDelete?


/* =========================================================
   END OF PLAYGROUND 5
   NEXT:
   PLAYGROUND 6 → INDEXES & EXPLAIN (DEEP DIVE)
   ========================================================= */
