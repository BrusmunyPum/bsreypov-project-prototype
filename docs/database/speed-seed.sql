-- Makes a big, realistic database for the speed test. Used by speed-test.mjs only. Never run it on real data.
-- psql -v days=365 -v per_day=300
-- Shape: 1 company, 5 selling sites (4 mart + 1 restaurant) with 3 tills each, 1 warehouse, 3000 items,
--        per_day receipts per site per day, 3 lines per receipt, one cash payment per receipt.
-- The rows are written directly (rules switched off) because the point is the SIZE of the tables.
-- Every number is made to add up, so the data-quality checks still pass.
\set ON_ERROR_STOP on
begin;
set local session_replication_role = replica;

insert into company (id, name_kh) values (1, 'SP GROUP BUSINESS');
insert into business (id, company_id, code, name, type) values (1,1,'BIZ-MART','Mart','mart'), (2,1,'BIZ-REST','Restaurant','restaurant'), (3,1,'BIZ-WH','Warehouse','warehouse');
insert into branch (id, business_id, code, name) values (1,1,'BR-01','A'), (2,1,'BR-02','B'), (3,1,'BR-03','C'), (4,2,'BR-04','D'), (5,1,'BR-05','E'), (6,3,'BR-06','Warehouse');
insert into till (id, branch_id, code) select g, (g - 1) / 3 + 1, 'POS-' || lpad(g::text, 2, '0') from generate_series(1, 15) g;
insert into role (id, company_id, code, name, base, scope, home_path) values (1,1,'owner','Owner','admin','all','/'), (2,1,'cashier','Cashier','cashier','own','/');
-- person 1 = owner, 2..16 = one cashier per till, 17..216 = other staff (200 users)
insert into person (id, company_id, role_id, code, full_name, username, password_hash, pin_hmac)
  select g, 1, case when g = 1 then 1 else 2 end, 'P-' || g, 'Person ' || g, 'user' || g, 'x', decode(md5(g::text), 'hex') from generate_series(1, 216) g;
insert into item_category (id, business_id, code, name) select g, 1, 'C' || g, 'Category ' || g from generate_series(1, 20) g;
insert into item (id, company_id, sku, name, kind, unit)
  select g, 1, 'SKU-' || lpad(g::text, 5, '0'), 'Item ' || g || ' ' || md5(g::text), 'goods', 'pcs' from generate_series(1, 3000) g;
insert into item_barcode (company_id, code, item_id) select 1, '885' || lpad(g::text, 10, '0'), g from generate_series(1, 3000) g;
insert into business_item (business_id, item_id, category_id, price) select b, g, g % 20 + 1, round((0.3 + (g % 97) * 0.11)::numeric, 2) from generate_series(1, 3000) g, (values (1), (2)) v(b);

-- Opening stock: 100000 of each item at each selling site, so no stock is ever below zero.
insert into stock_count (id, branch_id, no, kind, business_date, status, created_by) select b, b, 'OPEN-' || b, 'opening', (current_date - :days) - 1, 'posted', 1 from generate_series(1, 5) b;
insert into stock_count_line (id, count_id, item_id, expected_qty, counted_qty) select (b - 1) * 3000 + i, b, i, 0, 100000 from generate_series(1, 5) b, generate_series(1, 3000) i;
insert into stock_movement (branch_id, item_id, type, qty, unit_cost, created_by, count_line_id, moved_at)
  select b, i, 'opening', 100000, 0.3, 1, (b - 1) * 3000 + i, (current_date - :days) - 1 from generate_series(1, 5) b, generate_series(1, 3000) i;

-- Shifts: one closed shift per till per day. id = day * 15 + till
insert into shift (id, branch_id, code, till_id, person_id, business_date, status, fx_rate, opened_at, closed_at, counted_usd, counted_khr, expected_usd, expected_khr, difference_usd)
  select d * 15 + t, (t - 1) / 3 + 1, 'SH-' || d || '-' || t, t, t + 1, (current_date - :days) + d, 'closed', 4100,
         (current_date - :days) + d + time '07:00', (current_date - :days) + d + time '21:00', 0, 0, 0, 0, 0
  from generate_series(0, :days - 1) d, generate_series(1, 15) t;

-- Receipt lines. Receipt number g: site = g % 5 + 1, day = (g / 5) / per_day, till = (g / 5) % 3 + 1 inside the site.
create temp table n as select :days * 5 * :per_day as total;
insert into sale_line (id, sale_id, no, item_id, item_name, unit, qty, list_price, unit_price, unit_cost)
  select g * 3 + k, g, k + 1, (g * 7 + k * 1013) % 3000 + 1, 'Item', 'pcs', 1 + (g + k) % 2, p.price, p.price, 0.3
  from generate_series(1, (select total from n)) g, generate_series(0, 2) k
  join lateral (select round((0.3 + (((g * 7 + k * 1013) % 3000 + 1) % 97) * 0.11)::numeric, 2) as price) p on true;
insert into sale (id, branch_id, receipt_no, channel, shift_id, till_id, cashier_id, business_date, sold_at, fx_rate, list_usd, total_usd)
  select s.g, s.g % 5 + 1, 'R-' || s.g, 'till', s.day * 15 + s.till, s.till, s.till + 1, (current_date - :days) + s.day,
         (current_date - :days) + s.day + time '08:00' + ((s.g / 5) % :per_day) * interval '2 minutes', 4100, a.total, a.total
  from (select g, (g / 5) / :per_day as day, (g % 5) * 3 + (g / 5) % 3 + 1 as till from generate_series(1, (select total from n)) g) s
  join lateral (select sum(round(l.qty * l.list_price, 2)) as total from sale_line l where l.sale_id = s.g) a on true;
insert into payment (sale_id, direction, method, currency, amount, fx_rate, amount_usd, shift_id, received_by, received_at)
  select id, 'in', 'cash', 'USD', total_usd, 4100, total_usd, shift_id, cashier_id, sold_at from sale where total_usd > 0;
insert into stock_movement (branch_id, item_id, type, qty, unit_cost, created_by, sale_line_id, moved_at)
  select s.branch_id, l.item_id, 'sale', -l.qty, 0.3, s.cashier_id, l.id, s.sold_at from sale_line l join sale s on s.id = l.sale_id;
insert into stock_balance (branch_id, item_id, on_hand, avg_cost)
  select branch_id, item_id, sum(qty), 0.3 from stock_movement group by branch_id, item_id;

-- Other history: approvals (a few pending), audit trail, wholesale customers with invoices
insert into approval_request (branch_id, type, mode, status, amount_usd, requested_by, requested_at, closed_at)
  select g % 5 + 1, 'discount', 'gate', case when g % 2000 = 0 then 'pending' else 'approved' end, 2, g % 15 + 2, now() - (g % 365) * interval '1 day', case when g % 2000 = 0 then null else now() end from generate_series(1, :days * 100) g;
insert into approval_decision (request_id, decision, decided_by) select id, 'approve', 1 from approval_request where status = 'approved';
insert into audit_log (at, person_id, branch_id, action, subject_type, subject_id)
  select now() - (g % 365) * interval '1 day' - g * interval '1 second', g % 15 + 2, g % 5 + 1, 'sale.create', 'sale', g from generate_series(1, :days * 5 * :per_day) g;
insert into customer (id, company_id, code, name, type, credit_limit_usd) select g, 1, 'CU-' || g, 'Customer ' || g, 'company', 5000 from generate_series(1, 300) g;
insert into sales_invoice (id, branch_id, no, customer_id, invoice_date, due_date, total_usd, status, created_by, confirmed_by, confirmed_at)
  select g, g % 5 + 1, 'INV-' || g, g % 300 + 1, (current_date - :days) + g % 365, (current_date - :days) + g % 365 + 30, 100 + g % 400, 'confirmed', 2, 1, now() from generate_series(1, :days * 20) g;
insert into payment (invoice_id, direction, method, currency, amount, fx_rate, amount_usd, received_by)
  select id, 'in', 'bank', 'USD', total_usd / 2, 4100, total_usd / 2, 1 from sales_invoice where id % 2 = 0;

-- Open shifts for the load test (one per till, ids 900001+), so a receipt can be saved while the history is big.
insert into shift (id, branch_id, code, till_id, person_id, business_date, status, fx_rate, opened_at, float_usd, float_khr)
  select 900000 + t, (t - 1) / 3 + 1, 'LOAD-' || t, t, t + 1, current_date, 'open', 4100, now(), 0, 0 from generate_series(1, 15) t;

commit;

-- Counters after a bulk import with fixed ids (README, section 7, point 3)
do $$ declare t text; begin
  for t in select relname from pg_class c where relnamespace = 'public'::regnamespace and relkind = 'r' and exists (select 1 from pg_attribute a where a.attrelid = c.oid and a.attname = 'id' and a.attidentity <> '') loop
    execute format('select setval(pg_get_serial_sequence(%L, ''id''), greatest((select coalesce(max(id), 1) from %I), 1))', t, t);
  end loop;
end $$;
analyze;
