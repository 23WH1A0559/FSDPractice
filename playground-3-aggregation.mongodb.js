/* =========================================================
   PLAYGROUND 3: AGGREGATION (playground-aggregation.mongodb.js)
   ========================================================= */

//
// GOAL: Master GROUP BY and analytics queries in SQL
//
use('Sampledb')
// BASIC GROUP BY

// TODO [ ] List count of orders per status
// SELECT status, COUNT(*) AS count FROM orders GROUP BY status;
db.orders.aggregate([
  {
    $group: {
      _id: "$status",
      count: { $sum: 1 }
    }
  }
]);

// TODO [ ] List total revenue per status
// SELECT status, SUM(total) AS total_revenue FROM orders GROUP BY status;
db.orders.aggregate([
  {
    $group: {
      _id: "$status",
      total_revenue: { $sum: "$total" }
    }
  }
]);

// FILTER + GROUP

// TODO [ ] List count of delivered orders per user
// SELECT user_id, COUNT(*) FROM orders WHERE status='delivered' GROUP BY user_id;
db.orders.aggregate([
   { $match: { status: "delivered" } },
   {
     $group: {
         _id: "$user_id",
         count: { $sum: 1 }
     }
   }
]);

// ARRAY AGGREGATION

// TODO [ ] List total quantity per product
// SELECT product, SUM(qty) AS total_qty FROM order_items GROUP BY product;
db.orders.aggregate([
   { $unwind: "$items" },
   {
       $group: {
             _id: "$items.product",
             total_qty: { $sum: "$items.qty" }
         }
   }
]);

// DERIVED FIELDS
// TODO [ ] List revenue per product
// SELECT product, SUM(price * qty) AS revenue FROM order_items GROUP BY product;
db.orders.aggregate([
   { $unwind: "$items" },
   {
         $group: {
               _id: "$items.product",
               revenue: { $sum: { $multiply: [ "$items.price", "$items.qty" ] } }
           }
   }
]);

// SORT & LIMIT
// TODO [ ] List top 3 products by revenue
// SELECT product, SUM(price*qty) AS revenue FROM order_items GROUP BY product ORDER BY revenue DESC LIMIT 3;
db.orders.aggregate([
   { $unwind: "$items" },
   {
         $group: {
               _id: "$items.product",
               revenue: { $sum: { $multiply: [ "$items.price", "$items.qty" ] } }   
             }
   },
   { $sort: { revenue: -1 } },
   { $limit: 3 }
]);

// GLOBAL AGGREGATION
// TODO [ ] List total revenue across all orders
// SELECT SUM(total) AS total_revenue FROM orders;
db.orders.aggregate([
   {
         $group: {
               _id: null,
               total_revenue: { $sum: "$total" }
           }
   }
]);

// OPTIONAL (ADVANCED)
// TODO [ ] List daily revenue
// SELECT DATE(ordered_at) AS day, SUM(total) AS revenue FROM orders GROUP BY DATE(ordered_at) ORDER BY day;
db.orders.aggregate([
   {
         $group: {
               _id: { $dateToString: { format: "%Y-%m-%d", date: "$ordered_at" } },    
               revenue: { $sum: "$total" }
           }
   },
   { $sort: { "_id": 1 } }
]);




/* =========================================================
   END OF TODO PLAYGROUND
   ========================================================= */
