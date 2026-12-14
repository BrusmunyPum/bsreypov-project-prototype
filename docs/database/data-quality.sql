-- Data-quality checks. Read-only. Run on real data (after the Excel import, and every week):
--     select * from bms_data_quality() where bad_rows > 0;
-- error = the data is wrong, fix it.   warn = look at it, it may be fine.
-- The constraints in schema.sql already stop orphans, negative prices and duplicate keys, so those are not repeated here.
-- These checks look for what a constraint cannot see: numbers that must add up across tables.

create or replace function bms_data_quality() returns table (check_name text, severity text, bad_rows bigint, example text)
language sql stable as $$
  with c (check_name, severity, ids) as (
    -- Stock
    select 'stock number differs from the sum of its history', 'error',
      (select array_agg(b.branch_id || '/' || b.item_id) from stock_balance b
        where b.on_hand <> coalesce((select sum(qty) from stock_movement m where m.branch_id = b.branch_id and m.item_id = b.item_id), 0))
    union all select 'stock history without a stock number', 'error',
      (select array_agg(distinct m.branch_id || '/' || m.item_id) from stock_movement m
        where not exists (select 1 from stock_balance b where b.branch_id = m.branch_id and b.item_id = m.item_id))
    union all select 'stock below zero', 'warn',
      (select array_agg(branch_id || '/' || item_id) from stock_balance where on_hand < 0)
    union all select 'service item with stock', 'error',
      (select array_agg(distinct m.item_id::text) from stock_movement m join item i on i.id = m.item_id where i.kind in ('service','recipe'))
    union all select 'average cost below zero', 'error',
      (select array_agg(branch_id || '/' || item_id) from stock_balance where avg_cost < 0)
    -- Sales and money
    union all select 'receipt total differs from its lines', 'error',
      (select array_agg(s.receipt_no) from sale s
        where s.list_usd <> (select coalesce(sum(round(l.qty * l.list_price, 2)), 0) from sale_line l where l.sale_id = s.id))
    union all select 'receipt without lines', 'error',
      (select array_agg(s.receipt_no) from sale s where not exists (select 1 from sale_line l where l.sale_id = s.id))
    union all select 'paid receipt with less money than its total', 'error',
      (select array_agg(s.receipt_no) from sale s
        where s.status = 'completed' and s.channel in ('till','table')
          and coalesce((select sum(case direction when 'in' then amount_usd else -amount_usd end) from payment p where p.sale_id = s.id and p.voided_at is null and p.sale_return_id is null), 0) + 0.01 < s.total_usd)
    union all select 'payment USD value differs from amount and rate', 'error',
      (select array_agg(id::text) from payment
        where abs(amount_usd - case currency when 'USD' then amount else amount / fx_rate end) > 0.01)
    union all select 'voided receipt without a void record', 'error',
      (select array_agg(s.receipt_no) from sale s where s.status = 'voided' and not exists (select 1 from sale_return r where r.sale_id = s.id and r.kind = 'void'))
    union all select 'void record on a receipt that is not voided', 'error',
      (select array_agg(s.receipt_no) from sale s join sale_return r on r.sale_id = s.id and r.kind = 'void' where s.status <> 'voided')
    union all select 'refund bigger than the receipt', 'error',
      (select array_agg(s.receipt_no) from sale s
        where (select coalesce(sum(amount_usd), 0) from sale_return r where r.sale_id = s.id) > s.total_usd)
    union all select 'closed shift with a wrong difference', 'error',
      (select array_agg(s.code) from shift s
        where s.status <> 'open' and s.expected_usd is not null and s.counted_usd is not null
          and s.difference_usd is not null and s.difference_usd <> (s.counted_usd - s.expected_usd) + (s.counted_khr - s.expected_khr) / s.fx_rate
          and abs(s.difference_usd - ((s.counted_usd - s.expected_usd) + (s.counted_khr - s.expected_khr) / s.fx_rate)) > 0.01)
    union all select 'shift still open after 2 days', 'warn',
      (select array_agg(code) from shift where status = 'open' and opened_at < now() - interval '2 days')
    -- Buying and wholesale
    union all select 'supplier bill total differs from its lines', 'error',
      (select array_agg(b.id::text) from supplier_bill b
        where b.status = 'open' and exists (select 1 from supplier_bill_line l where l.bill_id = b.id)
          and b.total_usd <> (select sum(round(l.qty * l.unit_cost, 2)) from supplier_bill_line l where l.bill_id = b.id))
    union all select 'received more than ordered', 'warn',
      (select array_agg(po_line_id::text) from v_po_line_progress where received > ordered)
    union all select 'invoice paid more than its total', 'error',
      (select array_agg(invoice_id::text) from v_invoice_balance where balance_usd < 0)
    union all select 'supplier bill paid more than its total', 'error',
      (select array_agg(bill_id::text) from v_bill_balance where balance_usd < 0)
    -- Approvals
    union all select 'gate request approved or rejected without a decision', 'error',
      (select array_agg(r.id::text) from approval_request r where r.mode = 'gate' and r.status in ('approved','rejected') and not exists (select 1 from approval_decision d where d.request_id = r.id))
    union all select 'decision on a request that is not closed', 'error',
      (select array_agg(r.id::text) from approval_request r join approval_decision d on d.request_id = r.id where r.status not in ('approved','rejected') )
    union all select 'approval waiting for more than 7 days', 'warn',
      (select array_agg(id::text) from approval_request where status = 'pending' and requested_at < now() - interval '7 days')
    -- Impossible values, missing data
    union all select 'date in the future', 'error',
      (select array_agg('sale ' || receipt_no) from sale where sold_at > now() + interval '5 minutes' or business_date > current_date + 1)
    union all select 'active item on sale with price 0', 'warn',
      (select array_agg(item_id::text) from v_branch_item where is_on and price = 0 and kind <> 'service')
    union all select 'same item name twice (active)', 'warn',
      (select array_agg(n) from (select lower(name) n from item where is_active group by 1 having count(*) > 1) d)
    union all select 'same customer phone twice', 'warn',
      (select array_agg(phone) from (select phone from customer where phone is not null and phone <> '' group by phone having count(*) > 1) d)
    union all select 'delivered order without a rider handover after 3 days', 'warn',
      (select array_agg(id::text) from delivery_order where pay_type = 'cod' and status = 'delivered' and cod_handover_id is null and created_at < now() - interval '3 days')
    union all select 'file with an empty key or a type we do not allow', 'error',
      (select array_agg(id::text) from file where btrim(storage_key) = '' or mime not in ('image/png','image/jpeg','image/webp','image/svg+xml','application/pdf','text/csv'))
    union all select 'file bigger than 3 MB', 'warn',
      (select array_agg(id::text) from file where size_bytes > 3 * 1024 * 1024)
  )
  select check_name, severity, coalesce(cardinality(ids), 0)::bigint, array_to_string(ids[1:3], ', ') from c
$$;
comment on function bms_data_quality() is 'Checks that numbers add up across tables. Run weekly and after every import. Rows with bad_rows > 0 need a look.';
