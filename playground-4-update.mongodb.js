/* =========================================================
   PLAYGROUND 4: UPDATE OPERATIONS (NO AGGREGATIONS)
   ========================================================= */
use("Sampledb");
/* =========================
   1. BASIC UPDATE
   ========================= */

// TODO [ ] Update status to 'delivered' for order with _id X
//UPDATE orders SET status = 'delivered' WHERE _id = X;
db.orders.updateOne(db.orders.updateOne(
  { _id: ObjectId("000000000000000000000000") },
  { $set: { status: "delivered" } }
))

// TODO [ ] Update multiple orders to status 'processing'
//UPDATE orders SET status = 'processing' WHERE status = 'pending';
db.orders.updateMany(
  { status: "pending" },
  { $set: { status: "processing" } }
)

// TODO [ ] Replace entire document (⚠ dangerous)
//UPDATE orders SET <entire new document> WHERE _id = X;
db.orders.replaceOne(
  { _id: ObjectId("000000000000000000000000") },
  {
    userId: "user1",
    items: [],
    total: 0,
    status: "processing"
  }
)

/* =========================
   2. NUMERIC OPERATIONS
   ========================= */

// TODO [ ] Increase total by 100 for a specific order
//UPDATE orders SET total = total + 100 WHERE _id = X;    
db.orders.updateOne(
  { _id: ObjectId("000000000000000000000000") },
  { $inc: { total: 100 } }
)

// TODO [ ] Decrease total by 50 for all cancelled orders
//UPDATE orders SET total = total - 50 WHERE status = 'cancelled';
db.orders.updateMany(
  { status: "cancelled" },
  { $inc: { total: -50 } }
)

// TODO [ ] Set minimum total to 100 if it doesn't exist
//UPDATE orders SET total = 100 WHERE total IS NULL;
db.orders.updateMany(
  {},
  { $setOnInsert: { total: 100 } },
  { upsert: true }
)

/* =========================
   3. ADDING FIELDS
   ========================= */

// TODO [ ] Add deliveredAt timestamp when status is delivered
//UPDATE orders SET deliveredAt = CURRENT_TIMESTAMP WHERE status = 'delivered' AND deliveredAt IS NULL;
db.orders.updateMany(
  { status: "delivered", deliveredAt: { $exists: false } },
  { $set: { deliveredAt: new Date() } }
)

// TODO [ ] Add isPriority flag to expensive orders
//UPDATE orders SET isPriority = true WHERE total > 1000;
db.orders.updateMany(
  { total: { $gt: 1000 } },
  { $set: { isPriority: true } }
)


/* =========================
   4. REMOVING FIELDS
   ========================= */

// TODO [ ] Remove isPriority flag
//UPDATE orders SET isPriority = NULL WHERE isPriority = true;
db.orders.updateMany(
  { isPriority: true },
  { $unset: { isPriority: "" } }
)

// TODO [ ] Remove deliveredAt from cancelled orders
//UPDATE orders SET deliveredAt = NULL WHERE status = 'cancelled';
db.orders.updateMany(
  { status: "cancelled" },
  { $unset: { deliveredAt: "" } }
)


/* =========================
   5. ARRAY: ADD ELEMENTS
   ========================= */

// TODO [ ] Add a new item to items array
// UPDATE orders SET items = items + { product: 'Mouse', price: 700, qty: 1 } WHERE _id = X;
db.orders.updateOne(
  { _id: ObjectId("000000000000000000000000") },
  {
    $push: {
      items: { product: "Mouse", price: 700, qty: 1 }
    }
  }
)

// TODO [ ] Add multiple items at once
// UPDATE orders SET items = items + [ { product: 'Keyboard', price: 1500, qty: 1 }, { product: 'USB Cable', price: 300, qty: 2 } ] WHERE _id = X;
db.orders.updateOne(
  { _id: ObjectId("000000000000000000000000") },
  {
    $push: {
      items: {
        $each: [
          { product: "Keyboard", price: 1500, qty: 1 },
          { product: "USB Cable", price: 300, qty: 2 }
        ]
      }
    }
  }
)

// TODO [ ] Add item only if it does NOT already exist
// UPDATE orders SET items = items + { product: 'Pen', price: 20, qty: 1 } WHERE _id = X AND NOT (items CONTAINS { product: 'Pen' });
db.orders.updateOne(
  { _id: ObjectId("000000000000000000000000") },
  {
    $addToSet: {
      items: { product: "Pen", price: 20, qty: 1 }
    }
  }
)


/* =========================
   6. ARRAY: UPDATE ELEMENTS
   ========================= */

// TODO [ ] Update quantity of product 'Keyboard' to 2
// UPDATE orders SET items[product='Keyboard'].qty = 2 WHERE items CONTAINS { product: 'Keyboard' };
db.orders.updateOne(
  { "items.product": "Keyboard" },
  { $set: { "items.$.qty": 2 } }
)

// TODO [ ] Increase quantity of ALL items by 1
// UPDATE orders SET items.qty = items.qty + 1;
db.orders.updateMany(
  {},
  { $inc: { "items.$[].qty": 1 } }
)

// TODO [ ] Increase qty by 2 only for Mouse items
// UPDATE orders SET items[product='Mouse'].qty = items[product='Mouse'].qty + 2 WHERE items CONTAINS { product: 'Mouse' };
db.orders.updateMany(
  {},
  {
    $inc: { "items.$[item].qty": 2 }
  },
  {
    arrayFilters: [{ "item.product": "Mouse" }]
  }
)


/* =========================
   7. ARRAY: REMOVE ELEMENTS
   ========================= */

// TODO [ ] Remove product 'Pen' from items
// UPDATE orders SET items = items - { product: 'Pen' };
db.orders.updateMany(
  {},
  { $pull: { items: { product: "Pen" } } }
)

// TODO [ ] Remove items with qty <= 0
// UPDATE orders SET items = items - { qty <= 0 };
db.orders.updateMany(
  {},
  { $pull: { items: { qty: { $lte: 0 } } } }
)

// TODO [ ] Remove last item from items array
// UPDATE orders SET items = items[0: -2];
db.orders.updateOne(
  { _id: ObjectId("000000000000000000000000") },
  { $pop: { items: 1 } }
)


/* =========================
   8. UPSERT PATTERNS
   ========================= */

// TODO [ ] Update order if exists, else create new one
//UPDATE orders SET status = 'processing', total = 500, createdAt = CURRENT_TIMESTAMP, items = [] WHERE userId = 'user999';
db.orders.updateOne(
  { userId: "user999" },
  {
    $set: { status: "processing", total: 500 },
    $setOnInsert: { createdAt: new Date(), items: [] }
  },
  { upsert: true }
)

/* =========================
   9. BULK FIXES
   ========================= */

// TODO [ ] Mark all orders without status as 'pending'
// UPDATE orders SET status = 'pending' WHERE status IS NULL;
db.orders.updateMany(
  { status: { $exists: false } },
  { $set: { status: "pending" } }
)

// TODO [ ] Normalize status to lowercase
// UPDATE orders SET status = LOWER(status);
db.orders.updateMany(
  {},
  [{ $set: { status: { $toLower: "$status" } } }]
)

/* =========================================================
   END OF TODO PLAYGROUND 4
   ========================================================= */
