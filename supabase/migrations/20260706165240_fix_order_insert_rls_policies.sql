-- Fix: order_items INSERT was admin-only, blocking regular users from checkout.
-- A user should be able to insert order_items for their OWN orders.
DROP POLICY IF EXISTS "admin_insert_order_items" ON order_items;
CREATE POLICY "insert_own_order_items" ON order_items
  FOR INSERT TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM orders
      WHERE orders.id = order_items.order_id
        AND orders.user_id = auth.uid()
    )
  );

-- Fix: order_status_history INSERT was admin-only, blocking users from creating
-- the initial "Order placed" status entry at checkout.
DROP POLICY IF EXISTS "admin_insert_status_history" ON order_status_history;
CREATE POLICY "insert_own_status_history" ON order_status_history
  FOR INSERT TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM orders
      WHERE orders.id = order_status_history.order_id
        AND orders.user_id = auth.uid()
    )
  );
