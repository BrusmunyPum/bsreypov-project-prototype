-- Runs the real business flows on the empty schema and checks the result.
-- Everything happens inside one transaction that is rolled back, so nothing stays in the database.
-- Run it with:  npm run check   (see README.md)

begin;

create temp table result (no int generated always as identity, flow text, what text, ok boolean, detail text not null default '') on commit drop;

-- Something that must be true.
create function pg_temp.ok(p_flow text, p_what text, p_ok boolean, p_detail text default '') returns void language sql as $$
  insert into result (flow, what, ok, detail) values (p_flow, p_what, coalesce(p_ok, false), coalesce(p_detail, ''))
$$;

-- Something that the database must refuse, for the right reason.
create function pg_temp.refuses(p_flow text, p_what text, p_sql text, p_reason text) returns void language plpgsql as $$
begin
  begin
    execute p_sql;
    raise exception 'NOT REFUSED';
  exception when others then
    insert into result (flow, what, ok, detail) values (p_flow, 'REFUSED: ' || p_what, sqlerrm like '%' || p_reason || '%', sqlerrm);
  end;
end $$;

create function pg_temp.stock(p_branch bigint, p_item bigint) returns numeric language sql as $$
  select coalesce((select on_hand from stock_balance where branch_id = p_branch and item_id = p_item), 0)
$$;

-- ---------------------------------------------------------------------------
-- The demo company (small). Ids are fixed so the flows below are easy to read.
-- Sites: 1 = BR-01 mart, 2 = BR-02 mart, 3 = BR-03 mart, 4 = BR-04 restaurant, 6 = BR-06 warehouse
-- People: 1 owner, 11 + 12 managers BR-01, 21 + 22 cashiers BR-01, 31 manager BR-04, 32 cashier BR-04, 41 warehouse manager, 51 + 52 riders, 61 finance
-- Items: 1 cola, 2 coffee beans, 3 milk, 4 latte, 5 delivery fee, 6 local juice
-- ---------------------------------------------------------------------------
insert into company (id, name_kh) values (1, 'SP GROUP BUSINESS');
insert into business (id, company_id, code, name, type) values (1,1,'BIZ-MART','Mart','mart'), (2,1,'BIZ-REST','Restaurant','restaurant'), (3,1,'BIZ-WH','Warehouse','warehouse');
insert into branch (id, business_id, code, name) values (1,1,'BR-01','Central'), (2,1,'BR-02','Toul Kork'), (3,1,'BR-03','Sen Sok'), (4,2,'BR-04','BKK'), (6,3,'BR-06','Chom Chao');
insert into till (id, branch_id, code) values (1,1,'POS-01'), (2,1,'POS-02'), (4,2,'POS-04'), (7,4,'POS-07');
insert into kitchen_station (id, business_id, code, name) values (1,2,'bar','Bar');
insert into bank_account (id, company_id, bank, account) values (1,1,'aba','spgroup@abaa');
insert into role (id, company_id, code, name, base, scope, home_path) values
  (1,1,'owner','Owner','admin','all','/'), (2,1,'branch_manager','Manager','manager','own','/'), (3,1,'cashier','Cashier','cashier','own','/'),
  (4,1,'warehouse_manager','Warehouse manager','manager','own','/'), (5,1,'rider','Rider','delivery','own','/'), (6,1,'finance','Finance','finance','all','/');
insert into person (id, company_id, role_id, code, full_name, username, password_hash, pin_hmac) values
  (1,1,1,'ADM-01','Owner','owner','x','\x01'), (11,1,2,'MGR-01','Manager 1','m1','x','\x11'), (12,1,2,'MGR-02','Manager 2','m2','x','\x12'),
  (21,1,3,'CAS-01','Cashier 1','c1','x','\x21'), (22,1,3,'CAS-02','Cashier 2','c2','x','\x22'), (31,1,2,'MGR-07','Resto manager','m7','x','\x31'),
  (32,1,3,'CAS-16','Resto cashier','c16','x','\x32'), (41,1,4,'MGR-09','Warehouse manager','m9','x','\x41'),
  (51,1,5,'DEL-01','Rider 1','r1','x','\x51'), (52,1,5,'DEL-02','Rider 2','r2','x','\x52'), (61,1,6,'FIN-01','Finance','f1','x','\x61');
insert into reason (id, company_id, kind, code, name, direction, is_shrinkage) values (1,1,'waste','dish_cancel','Cancelled dish',-1,true), (2,1,'adjust','damaged','Damaged',-1,true);
insert into item (id, company_id, sku, name, kind, unit) values
  (1,1,'8850005','Cola','goods','can'), (2,1,'2001','Coffee beans','ingredient','g'), (3,1,'2002','Milk','ingredient','ml'),
  (4,1,'1004','Latte','recipe','cup'), (5,1,'DELIVERY','Delivery fee','service','time'), (6,1,'8895001','Local juice','goods','bottle');
insert into recipe_line (item_id, ingredient_id, qty) values (4,2,18), (4,3,200);
insert into business_item (business_id, item_id, price, on_by_default, min_stock, reorder_qty) values (1,1,0.60,true,10,50), (1,5,1.00,true,null,null), (1,6,1.00,false,5,20), (2,1,1.00,true,10,50), (3,1,0.60,true,10,50);
insert into business_item (business_id, item_id, price, station_id) values (2,4,2.50,1), (2,2,0,null), (2,3,0,null);
insert into branch_item (branch_id, item_id, price) values (2,1,0.65);
insert into branch_item (branch_id, item_id, is_on) values (3,6,true);

-- ---------------------------------------------------------------------------
do $$ begin
  perform pg_temp.ok('01 Prices', 'Cola costs $0.60 in the mart, $0.65 at BR-02, $1.00 in the restaurant',
    (select array_agg(price order by branch_id) from v_branch_item where item_id = 1 and branch_id in (1,2,4)) = array[0.60,0.65,1.00]);
  perform pg_temp.ok('01 Prices', 'The local juice is sold only at BR-03',
    (select array_agg(branch_id) from v_branch_item where item_id = 6 and is_on) = array[3::bigint]);

  perform pg_temp.refuses('02 Sign in', 'two people with the same PIN', $q$update person set pin_hmac = '\x21' where id = 22$q$, 'person_pin_uq');
  update person set is_active = false where id = 22;
  perform pg_temp.ok('02 Sign in', 'A suspended person stays in the history', exists (select 1 from person where id = 22));
  update person set is_active = true where id = 22;
end $$;

-- ---------------------------------------------------------------------------
do $$
declare c bigint; l bigint; r record;
begin
  for r in select * from (values (6,1,240,0.35), (1,1,100,0.35), (4,2,5000,0.01), (4,3,10000,0.002)) v(branch, item, qty, cost) loop
    insert into stock_count (branch_id, no, kind, business_date, status, created_by) values (r.branch, 'OPEN-' || r.branch || '-' || r.item, 'opening', '2026-12-01', 'posted', 1) returning id into c;
    insert into stock_count_line (count_id, item_id, expected_qty, counted_qty) values (c, r.item, 0, r.qty) returning id into l;
    insert into stock_movement (branch_id, item_id, type, qty, unit_cost, created_by, count_line_id) values (r.branch, r.item, 'opening', r.qty, r.cost, 1, l);
  end loop;
  perform pg_temp.ok('03 Opening stock', 'The stock of day one is loaded with its cost', pg_temp.stock(6,1) = 240 and (select avg_cost from stock_balance where branch_id = 6 and item_id = 1) = 0.35);
end $$;

-- ---------------------------------------------------------------------------
do $$
declare sh bigint; s bigint; sl bigint; rq bigint; rt bigint; rl bigint; cash record;
begin
  insert into shift (branch_id, code, till_id, person_id, business_date, fx_rate, float_usd, float_khr) values (1,'SHIFT-1',1,21,'2026-12-11',4100,200,400000) returning id into sh;
  perform pg_temp.refuses('04 Till', 'a second open drawer on the same till',
    $q$insert into shift (branch_id, code, till_id, person_id, business_date, fx_rate) values (1,'SHIFT-X',1,22,'2026-12-11',4100)$q$, 'shift_one_open_per_till_uq');
  perform pg_temp.refuses('04 Till', 'one cashier with two open drawers',
    $q$insert into shift (branch_id, code, till_id, person_id, business_date, fx_rate) values (1,'SHIFT-X',2,21,'2026-12-11',4100)$q$, 'shift_one_open_per_cashier_uq');

  -- 3 cola = $1.80. Customer gives 10,000 KHR, gets 2,600 KHR back.
  insert into sale (branch_id, receipt_no, channel, shift_id, till_id, cashier_id, business_date, fx_rate, list_usd, total_usd, vat_usd, change_khr, rounding_khr)
    values (1,'RCP-01-261211-0001','till',sh,1,21,'2026-12-11',4100,1.80,1.80,0.16,2600,-20) returning id into s;
  insert into sale_line (sale_id, no, item_id, item_name, unit, qty, list_price, unit_price, unit_cost) values (s,1,1,'Cola','can',3,0.60,0.60,0.35) returning id into sl;
  insert into payment (sale_id, method, currency, amount, fx_rate, amount_usd, shift_id, received_by) values (s,'cash','KHR',10000,4100,2.44,sh,21);
  insert into stock_movement (branch_id, item_id, type, qty, created_by, sale_line_id) values (1,1,'sale',-3,21,sl);
  select * into cash from v_shift_cash where shift_id = sh;
  perform pg_temp.ok('04 Till', 'Pay in riel with change: the drawer should have $200 and 407,400 KHR', cash.expected_usd = 200 and cash.expected_khr = 407400, cash.expected_usd || ' / ' || cash.expected_khr);
  perform pg_temp.ok('04 Till', 'Selling 3 cola takes 3 from stock', pg_temp.stock(1,1) = 97);
  perform pg_temp.refuses('04 Till', 'the same receipt line taking stock twice', format('insert into stock_movement (branch_id, item_id, type, qty, created_by, sale_line_id) values (1,1,''sale'',-3,21,%s)', sl), 'stock_movement_once_uq');
  perform pg_temp.refuses('04 Till', 'a void without an approval', format('insert into sale_return (sale_id, kind, amount_usd, reason, created_by) values (%s,''void'',1.80,''mistake'',21)', s), 'approval_request_id');

  -- Void it, with the approval of a manager.
  insert into approval_request (branch_id, type, mode, amount_usd, reason, shift_id, requested_by) values (1,'void','gate',1.80,'mistake',sh,21) returning id into rq;
  insert into approval_decision (request_id, decision, decided_by) values (rq,'approve',11);
  insert into sale_return (sale_id, kind, shift_id, amount_usd, reason, approval_request_id, created_by) values (s,'void',sh,1.80,'mistake',rq,21) returning id into rt;
  insert into sale_return_line (return_id, sale_line_id, qty, outcome) values (rt,sl,3,'restock') returning id into rl;
  insert into payment (sale_id, sale_return_id, direction, method, currency, amount, fx_rate, amount_usd, shift_id, received_by) values (s,rt,'out','cash','KHR',7400,4100,1.80,sh,21);
  insert into stock_movement (branch_id, item_id, type, qty, created_by, return_line_id) values (1,1,'sale_void',3,21,rl);
  update sale set status = 'voided' where id = s;
  select * into cash from v_shift_cash where shift_id = sh;
  perform pg_temp.ok('04 Till', 'After the void: cash and stock are back to the start', cash.expected_khr = 400000 and pg_temp.stock(1,1) = 100, cash.expected_khr || ' KHR, stock ' || pg_temp.stock(1,1));

  update shift set status = 'closed', closed_at = now(), expected_usd = cash.expected_usd, expected_khr = cash.expected_khr, counted_usd = 198, counted_khr = 400000, difference_usd = -2 where id = sh;
  perform pg_temp.refuses('04 Till', 'the cashier reviewing the own shift', format('update shift set status = ''reviewed'', reviewed_by = 21 where id = %s', sh), 'check constraint');
  perform pg_temp.refuses('04 Till', 'closing a shift without counting', $q$insert into shift (branch_id, code, till_id, person_id, business_date, fx_rate, status) values (1,'SHIFT-Y',2,22,'2026-12-11',4100,'closed')$q$, 'check constraint');
end $$;

-- ---------------------------------------------------------------------------
do $$
declare a bigint; b bigint;
begin
  insert into approval_request (branch_id, type, mode, percent, requested_by) values (1,'discount','gate',8,21) returning id into a;
  insert into approval_involved values (a, 12);
  perform pg_temp.refuses('05 Approvals', 'approving your own request', format('insert into approval_decision (request_id, decision, decided_by) values (%s,''approve'',21)', a), 'approval.self');
  perform pg_temp.refuses('05 Approvals', 'approval by a person involved in it', format('insert into approval_decision (request_id, decision, decided_by) values (%s,''approve'',12)', a), 'approval.self');
  perform pg_temp.refuses('05 Approvals', 'rejecting without a reason', format('insert into approval_decision (request_id, decision, decided_by) values (%s,''reject'',11)', a), 'check constraint');
  perform pg_temp.refuses('05 Approvals', 'marking it approved without a decision', format('update approval_request set status = ''approved'' where id = %s', a), 'approval.no_decision');
  perform pg_temp.refuses('05 Approvals', 'creating a request that is already approved', $q$insert into approval_request (branch_id, type, mode, status, requested_by) values (1,'discount','gate','approved',21)$q$, 'approval.no_decision');
  insert into approval_decision (request_id, decision, decided_by) values (a,'approve',11);
  perform pg_temp.ok('05 Approvals', 'The manager approves: the request becomes approved', (select status from approval_request where id = a) = 'approved');
  perform pg_temp.refuses('05 Approvals', 'deciding the same request twice', format('insert into approval_decision (request_id, decision, note, decided_by) values (%s,''reject'',''no'',1)', a), 'approval.already_decided');
  perform pg_temp.refuses('05 Approvals', 'changing the amount afterwards', format('update approval_request set percent = 50 where id = %s', a), 'approval.locked');
  perform pg_temp.refuses('05 Approvals', 'deleting a decision', format('delete from approval_decision where request_id = %s', a), 'history.locked');
  insert into approval_request (branch_id, type, mode, status, flag, amount_usd, requested_by, review_status) values (1,'discount','review','approved','manager_on_till',3,11,'pending') returning id into b;
  perform pg_temp.refuses('05 Approvals', 'a manager reviewing the own work', format('update approval_request set review_status = ''reviewed'', reviewed_by = 11 where id = %s', b), 'check constraint');
  update approval_request set review_status = 'reviewed', reviewed_by = 1, reviewed_at = now() where id = b;
  perform pg_temp.ok('05 Approvals', 'The owner reviews the work of a manager afterwards', (select review_status from approval_request where id = b) = 'reviewed');
end $$;

-- ---------------------------------------------------------------------------
do $$
declare t bigint; sh bigint; o bigint; r1 bigint; r2 bigint; ol bigint; ol2 bigint; p bigint; s bigint; sl bigint; rq bigint; ad bigint; al bigint; rt bigint; before numeric; i int;
begin
  insert into dining_table (branch_id, name) values (4,'T1') returning id into t;
  insert into shift (branch_id, code, till_id, person_id, business_date, fx_rate) values (4,'SHIFT-R',7,32,'2026-12-11',4100) returning id into sh;
  insert into table_order (branch_id, table_id, opened_by) values (4,t,32) returning id into o;
  perform pg_temp.refuses('06 Restaurant', 'two open bills on one table', format('insert into table_order (branch_id, table_id, opened_by) values (4,%s,32)', t), 'table_order_one_open_uq');

  -- Round 1: two lattes. Beans and milk leave now.
  insert into order_round (table_order_id, no, sent_by) values (o,1,32) returning id into r1;
  insert into order_line (round_id, item_id, item_name, qty, unit_price) values (r1,4,'Latte',2,2.50) returning id into ol;
  insert into stock_movement (branch_id, item_id, type, qty, created_by, order_line_id) select 4, ingredient_id, 'kitchen', -qty * 2, 32, ol from recipe_line where item_id = 4;
  insert into kitchen_ticket (branch_id, station_id, business_date, no, order_round_id) values (4,1,'2026-12-11',1,r1);
  perform pg_temp.ok('06 Restaurant', 'Two lattes sent: 36 g of beans and 400 ml of milk leave stock at once', pg_temp.stock(4,2) = 4964 and pg_temp.stock(4,3) = 9600);
  perform pg_temp.refuses('06 Restaurant', 'stock of a dish (only ingredients have stock)', format('insert into stock_movement (branch_id, item_id, type, qty, created_by, order_line_id) values (4,4,''kitchen'',-1,32,%s)', ol), 'stock.no_stock_item');

  -- Round 2: one latte, cancelled after it was cooked.
  insert into order_round (table_order_id, no, sent_by) values (o,2,32) returning id into r2;
  insert into order_line (round_id, item_id, item_name, qty, unit_price) values (r2,4,'Latte',1,2.50) returning id into ol2;
  insert into stock_movement (branch_id, item_id, type, qty, created_by, order_line_id) select 4, ingredient_id, 'kitchen', -qty, 32, ol2 from recipe_line where item_id = 4;
  perform pg_temp.refuses('06 Restaurant', 'cancelling a sent dish without an approval', format('update order_line set cancelled_at = now(), was_cooked = true where id = %s', ol2), 'check constraint');
  insert into approval_request (branch_id, type, mode, amount_usd, requested_by) values (4,'dish_cancel','gate',2.50,32) returning id into rq;
  insert into approval_decision (request_id, decision, decided_by) values (rq,'approve',31);
  update order_line set cancelled_at = now(), cancelled_by = 32, cancel_reason = 'wrong order', was_cooked = true, approval_request_id = rq where id = ol2;
  insert into stock_movement (branch_id, item_id, type, qty, created_by, order_line_id) select 4, ingredient_id, 'kitchen_return', qty, 32, ol2 from recipe_line where item_id = 4;
  insert into stock_adjustment (branch_id, no, kind, status, order_line_id, created_by) values (4,'W-1','waste','posted',ol2,32) returning id into ad;
  insert into stock_adjustment_line (adjustment_id, item_id, qty, reason_id) values (ad,4,-1,1) returning id into al;
  insert into stock_movement (branch_id, item_id, type, qty, created_by, adjustment_line_id) select 4, ingredient_id, 'waste', -qty, 32, al from recipe_line where item_id = 4;
  perform pg_temp.ok('06 Restaurant', 'A cooked dish that is cancelled becomes waste: the beans do not come back', pg_temp.stock(4,2) = 4946
    and (select sum(qty) from stock_movement where type = 'waste' and item_id = 2) = -18);

  -- Split the bill: two people pay one latte each.
  update table_order set status = 'billed', split_mode = 'items' where id = o;
  for i in 1..2 loop
    insert into sale (branch_id, receipt_no, channel, shift_id, till_id, cashier_id, table_order_id, business_date, fx_rate, list_usd, total_usd) values (4,'RCP-07-261211-000' || i,'table',sh,7,32,o,'2026-12-11',4100,2.50,2.50) returning id into s;
    insert into sale_line (sale_id, no, item_id, item_name, unit, qty, list_price, unit_price, order_line_id) values (s,1,4,'Latte','cup',1,2.50,2.50,ol) returning id into sl;
    insert into payment (sale_id, method, amount, fx_rate, amount_usd, shift_id, received_by) values (s,'cash',2.50,4100,2.50,sh,32);
    insert into bill_part (table_order_id, no, sale_id) values (o,i,s) returning id into p;
    insert into bill_part_line values (p,ol,1);
  end loop;
  perform pg_temp.refuses('06 Restaurant', 'cutting the ingredients again when the customer pays', format('insert into stock_movement (branch_id, item_id, type, qty, created_by, sale_line_id) values (4,2,''sale'',-18,32,%s)', sl), 'stock.already_cut');
  update table_order set status = 'paid', closed_at = now() where id = o;
  perform pg_temp.ok('06 Restaurant', 'Split bill: two receipts pay for all the dishes that were not cancelled',
    (select sum(total_usd) from sale where table_order_id = o) = (select sum(l.qty * l.unit_price) from order_line l join order_round r on r.id = l.round_id where r.table_order_id = o and l.cancelled_at is null));
  -- The last receipt is voided. The latte was already made, so nothing comes back.
  before := pg_temp.stock(4,2);
  insert into approval_request (branch_id, type, mode, amount_usd, shift_id, requested_by) values (4,'void','gate',2.50,sh,32) returning id into rq;
  insert into approval_decision (request_id, decision, decided_by) values (rq,'approve',31);
  insert into sale_return (sale_id, kind, shift_id, amount_usd, reason, approval_request_id, created_by) values (s,'void',sh,2.50,'wrong payment',rq,32) returning id into rt;
  insert into sale_return_line (return_id, sale_line_id, qty, outcome) values (rt,sl,1,'already_made') returning id into al;
  insert into payment (sale_id, sale_return_id, direction, method, amount, fx_rate, amount_usd, shift_id, received_by) values (s,rt,'out','cash',2.50,4100,2.50,sh,32);
  update sale set status = 'voided' where id = s;
  perform pg_temp.refuses('06 Restaurant', 'putting the ingredients of a dish already made back into stock', format('insert into stock_movement (branch_id, item_id, type, qty, created_by, return_line_id) values (4,2,''sale_void'',18,32,%s)', al), 'stock.already_made');
  perform pg_temp.ok('06 Restaurant', 'A voided latte: the customer gets $2.50 back, the beans do not come back', pg_temp.stock(4,2) = before and (select expected_usd from v_shift_cash where shift_id = sh) = 2.50);
  insert into table_order (branch_id, table_id, opened_by) values (4,t,32);
  perform pg_temp.ok('06 Restaurant', 'The table is free again for the next guests', (select count(*) from table_order where table_id = t and status = 'open') = 1);
end $$;

-- ---------------------------------------------------------------------------
do $$
declare c bigint; l bigint;
begin
  insert into stock_count (branch_id, no, kind, business_date, status, created_by) values (4,'DC-1','daily_close','2026-12-11','posted',31) returning id into c;
  insert into stock_count_line (count_id, item_id, expected_qty, counted_qty, opening_qty, received_qty, used_qty, waste_qty, other_qty) values (c,2,4946,4930,5000,0,36,18,0) returning id into l;
  insert into stock_count_line (count_id, item_id, expected_qty, counted_qty) values (c,3,9200,null);
  insert into stock_movement (branch_id, item_id, type, qty, created_by, count_line_id) values (4,2,'count',-16,31,l);
  perform pg_temp.ok('07 Daily close', 'Opening - used - waste = expected; counted is 16 g less, and stock follows the count',
    (select opening_qty + received_qty - used_qty - waste_qty + other_qty = expected_qty and diff_qty = -16 from stock_count_line where id = l) and pg_temp.stock(4,2) = 4930);
  perform pg_temp.ok('07 Daily close', 'Milk was not counted: it stays the same and the owner can find it',
    pg_temp.stock(4,3) = 9400 and (select count(*) from stock_count_line where count_id = c and counted_qty is null) = 1, 'milk ' || pg_temp.stock(4,3));
  perform pg_temp.refuses('07 Daily close', 'closing the same day twice', $q$insert into stock_count (branch_id, no, kind, business_date, status, created_by) values (4,'DC-2','daily_close','2026-12-11','posted',31)$q$, 'stock_count_one_close_uq');
end $$;

-- ---------------------------------------------------------------------------
do $$
declare po bigint; pl bigint; gr bigint; gl bigint; b bigint; i int; avg1 numeric;
begin
  insert into supplier (id, company_id, code, name) values (1,1,'SUP-01','Beverage Co');
  insert into purchase_order (branch_id, no, supplier_id, status, total_usd, created_by) values (1,'PO-1',1,'ordered',34,11) returning id into po;
  insert into purchase_order_line (po_id, item_id, qty, unit_price) values (po,1,100,0.34) returning id into pl;
  -- Two deliveries: 60 and then 40.
  for i in 1..2 loop
    insert into goods_receipt (branch_id, no, supplier_id, po_id, received_by) values (1,'GR-' || i,1,po,12) returning id into gr;
    insert into goods_receipt_line (goods_receipt_id, po_line_id, item_id, qty, unit_cost) values (gr,pl,1,case i when 1 then 60 else 40 end,0.34) returning id into gl;
    insert into stock_movement (branch_id, item_id, type, qty, unit_cost, created_by, goods_receipt_line_id) values (1,1,'goods_in',case i when 1 then 60 else 40 end,0.34,12,gl);
  end loop;
  select avg_cost into avg1 from stock_balance where branch_id = 1 and item_id = 1;
  perform pg_temp.ok('08 Buying', 'Average cost: 100 at $0.35 + 100 at $0.34 = $0.345', pg_temp.stock(1,1) = 200 and round(avg1, 4) = 0.3450, avg1::text);
  perform pg_temp.ok('08 Buying', 'Before the owner confirms, the goods use the price of the PO', not exists (
    select 1 from stock_movement m join goods_receipt_line g on g.id = m.goods_receipt_line_id join purchase_order_line o on o.id = g.po_line_id where o.po_id = po and m.unit_cost <> o.unit_price));
  -- The owner confirms a different cost.
  insert into stock_movement (branch_id, item_id, type, qty, unit_cost, created_by, goods_receipt_line_id) values (1,1,'cost_adjust',0,0.35,1,gl);
  perform pg_temp.ok('08 Buying', 'The owner corrects the cost: stock is the same, the cost changes, and it is in the history', pg_temp.stock(1,1) = 200 and (select avg_cost from stock_balance where branch_id = 1 and item_id = 1) = 0.35);
  -- Two bills of 60 each, for 100 received.
  for i in 1..2 loop
    insert into supplier_bill (branch_id, supplier_id, po_id, supplier_invoice_no, bill_date, due_date, total_usd, match_status, created_by) values (1,1,po,'INV-' || i,'2026-12-11','2026-12-26',20.40,case i when 1 then 'auto' else 'pending' end,61) returning id into b;
    insert into supplier_bill_line (bill_id, po_line_id, item_id, qty, unit_cost) values (b,pl,1,60,0.34);
  end loop;
  perform pg_temp.ok('08 Buying', 'Two bills of 60 for 100 received: the system sees 120 billed', (select billed > received from v_po_line_progress where po_line_id = pl));
  perform pg_temp.ok('08 Buying', 'A bill that is different cannot be paid yet', not (select may_pay from v_bill_balance where bill_id = b));
  perform pg_temp.refuses('08 Buying', 'recording the same supplier bill twice', $q$insert into supplier_bill (branch_id, supplier_id, supplier_invoice_no, bill_date, due_date, total_usd, created_by) values (1,1,'inv-1','2026-12-11','2026-12-26',20.40,61)$q$, 'supplier_bill_once_uq');
end $$;

-- ---------------------------------------------------------------------------
do $$
declare q bigint; t bigint; tl bigint;
begin
  insert into stock_request (branch_id, no, to_branch_id, created_by) values (2,'SR-1',6,12) returning id into q;
  insert into stock_request_line (request_id, item_id, qty) values (q,1,48);
  update stock_request_line set approved_qty = 24 where request_id = q;
  update stock_request set status = 'approved', decided_by = 41, decided_at = now() where id = q;
  perform pg_temp.ok('09 Warehouse', 'Asked 48, approved 24: those 24 are kept for BR-02 (216 left to promise)', (select available from v_stock_available where branch_id = 6 and item_id = 1) = 216);
  insert into stock_transfer (branch_id, no, to_branch_id, request_id, driver, sent_by) values (6,'TR-1',2,q,'Dara',41) returning id into t;
  insert into stock_transfer_line (transfer_id, item_id, qty, unit_cost) values (t,1,24,0.35) returning id into tl;
  insert into stock_movement (branch_id, item_id, type, qty, created_by, transfer_line_id) values (6,1,'transfer_out',-24,41,tl);
  update stock_request set status = 'in_transit' where id = q;
  perform pg_temp.ok('09 Warehouse', 'Sent: it left the warehouse and is not yet at BR-02', pg_temp.stock(6,1) = 216 and pg_temp.stock(2,1) = 0);
  perform pg_temp.refuses('09 Warehouse', 'sending more than the warehouse has', format('insert into stock_movement (branch_id, item_id, type, qty, created_by, transfer_line_id) values (6,1,''transfer_out'',-1000,41,%s)', tl), 'stock.not_enough');
  perform pg_temp.refuses('09 Warehouse', 'sending the same transfer twice', format('insert into stock_movement (branch_id, item_id, type, qty, created_by, transfer_line_id) values (6,1,''transfer_out'',-24,41,%s)', tl), 'stock_movement_once_uq');
  perform pg_temp.refuses('09 Warehouse', 'receiving 22 of 24 without a reason', format('update stock_transfer_line set received_qty = 22 where id = %s', tl), 'check constraint');
  update stock_transfer_line set received_qty = 22, diff_reason = 'broken on the road' where id = tl;
  update stock_transfer set status = 'received_diff', received_by = 12, received_at = now() where id = t;
  insert into stock_movement (branch_id, item_id, type, qty, unit_cost, created_by, transfer_line_id) values (2,1,'transfer_in',22,0.35,12,tl);
  -- The sender confirms: the 2 missing cans are booked as lost on the road.
  insert into stock_movement (branch_id, item_id, type, qty, created_by, transfer_line_id) values (6,1,'transfer_fix',2,41,tl), (6,1,'transit_loss',-2,41,tl);
  perform pg_temp.ok('09 Warehouse', 'Received 22, lost 2: 216 + 22 + 2 = 240, nothing disappears without a record',
    pg_temp.stock(6,1) = 216 and pg_temp.stock(2,1) = 22 and (select sum(qty) from stock_movement where type = 'transit_loss') = -2);
end $$;

-- ---------------------------------------------------------------------------
do $$
declare i1 bigint; p1 bigint; l1 bigint;
begin
  insert into customer (id, company_id, code, name, type, credit_limit_usd) values (1,1,'CUS-01','Angkor restaurant','company',500);
  insert into sales_invoice (branch_id, no, customer_id, invoice_date, due_date, total_usd, status, confirmed_by, confirmed_at, created_by) values (1,'INV-2612-0001',1,'2026-12-11','2026-12-18',300,'confirmed',11,now(),11) returning id into i1;
  insert into sales_invoice_line (invoice_id, item_id, item_name, unit, qty, unit_price) values (i1,1,'Cola','can',50,6) returning id into l1;
  insert into stock_movement (branch_id, item_id, type, qty, created_by, invoice_line_id) values (1,1,'invoice',-50,11,l1);
  insert into sales_invoice (branch_id, no, customer_id, invoice_date, due_date, total_usd, created_by) values (2,'INV-2612-0002',1,'2026-12-11','2026-12-18',250,12);
  perform pg_temp.ok('10 Wholesale', 'Credit is counted over all sites: $300 at BR-01 + $250 at BR-02 is over the $500 limit',
    (select sum(balance_usd) from v_invoice_balance where customer_id = 1) + 250 > (select credit_limit_usd from customer where id = 1));
  insert into payment (invoice_id, method, amount, fx_rate, amount_usd, bank_account_id, bank_ref, received_by) values (i1,'bank',100,4100,100,1,'ABA-777',61) returning id into p1;
  perform pg_temp.ok('10 Wholesale', 'Pay $100 of $300: $200 is still owed', (select balance_usd from v_invoice_balance where invoice_id = i1) = 200);
  perform pg_temp.refuses('10 Wholesale', 'recording the same bank transfer twice', format('insert into payment (invoice_id, method, amount, fx_rate, amount_usd, bank_account_id, bank_ref, received_by) values (%s,''bank'',100,4100,100,1,''ABA-777'',61)', i1), 'payment_bank_ref_uq');
  perform pg_temp.refuses('10 Wholesale', 'voiding a payment without a reason', format('update payment set voided_at = now(), voided_by = 1 where id = %s', p1), 'check constraint');
  perform pg_temp.refuses('10 Wholesale', 'cancelling an invoice without a reason', format('update sales_invoice set status = ''cancelled'' where id = %s', i1), 'check constraint');
end $$;

-- ---------------------------------------------------------------------------
do $$
declare d bigint; dl bigint; d2 bigint; dl2 bigint; before numeric; n1 int; n2 int; s bigint; sl bigint; h bigint;
begin
  insert into rider (id, branch_id, person_id, name, kind) values (1,1,51,'Rider 1','own'), (2,1,52,'Rider 2','own');
  insert into delivery_order (branch_id, business_date, no, customer_name, phone, address, pay_type, fee_usd, total_usd, status, created_by) values (1,'2026-12-11',1,'Guest','012','St 271','cod',1.00,7.00,'ready',21) returning id into d;
  insert into delivery_order_line (delivery_order_id, item_id, item_name, qty, unit_price) values (d,1,'Cola',10,0.60) returning id into dl;
  insert into delivery_order_line (delivery_order_id, item_id, item_name, qty, unit_price) values (d,5,'Delivery fee',1,1.00);
  -- Both riders tap "take it". The server uses this one statement.
  update delivery_order set rider_id = 1, status = 'out' where id = d and status = 'ready' and rider_id is null; get diagnostics n1 = row_count;
  update delivery_order set rider_id = 2, status = 'out' where id = d and status = 'ready' and rider_id is null; get diagnostics n2 = row_count;
  perform pg_temp.ok('11 Delivery', 'Two riders take the same job: only the first one gets it', n1 = 1 and n2 = 0);
  before := pg_temp.stock(1,1);
  insert into stock_movement (branch_id, item_id, type, qty, created_by, delivery_order_line_id) values (1,1,'delivery_out',-10,51,dl);
  perform pg_temp.ok('11 Delivery', 'The rider takes 10 cola: they leave stock now, not later', pg_temp.stock(1,1) = before - 10);
  perform pg_temp.refuses('11 Delivery', 'delivered without a receipt', format('update delivery_order set status = ''delivered'' where id = %s', d), 'check constraint');
  insert into sale (branch_id, receipt_no, channel, cashier_id, business_date, fx_rate, list_usd, total_usd) values (1,'DLV-261211-0001','delivery',51,'2026-12-11',4100,7.00,7.00) returning id into s;
  insert into sale_line (sale_id, no, item_id, item_name, unit, qty, list_price, unit_price, delivery_order_line_id) values (s,1,1,'Cola','can',10,0.60,0.60,dl) returning id into sl;
  insert into sale_line (sale_id, no, item_id, item_name, unit, qty, list_price, unit_price) values (s,2,5,'Delivery fee','time',1,1.00,1.00);
  insert into payment (sale_id, method, amount, fx_rate, amount_usd, received_by) values (s,'cod',7.00,4100,7.00,51);
  perform pg_temp.refuses('11 Delivery', 'taking the goods from stock again when they are delivered', format('insert into stock_movement (branch_id, item_id, type, qty, created_by, sale_line_id) values (1,1,''sale'',-10,51,%s)', sl), 'stock.already_cut');
  update delivery_order set status = 'delivered', sale_id = s where id = d;
  perform pg_temp.ok('11 Delivery', 'Rider 1 owes $7.00, the same as the receipt (the delivery fee is inside)', (select owed_usd from v_rider_cash where rider_id = 1) = 7.00 and (select total_usd from sale where id = s) = 7.00);
  insert into cod_handover (branch_id, rider_id, expected_usd, received_usd, received_by) values (1,1,7.00,6.00,11) returning id into h;
  update delivery_order set cod_handover_id = h where id = d;
  perform pg_temp.ok('11 Delivery', 'Rider brings $6.00: the $1.00 difference is recorded and the debt is closed', (select difference_usd from cod_handover where id = h) = -1.00 and not exists (select 1 from v_rider_cash where rider_id = 1));
  perform pg_temp.ok('11 Delivery', 'The cash is now in the safe: $198 from the drawer + $6 from the rider', (select usd from v_safe_balance where branch_id = 1) = 204, (select usd::text from v_safe_balance where branch_id = 1));

  -- A delivery that fails: the goods come back.
  before := pg_temp.stock(1,1);
  insert into delivery_order (branch_id, business_date, no, customer_name, phone, address, pay_type, total_usd, status, rider_id, created_by) values (1,'2026-12-11',2,'Guest 2','012','St 1','cod',3.00,'out',2,21) returning id into d2;
  insert into delivery_order_line (delivery_order_id, item_id, item_name, qty, unit_price) values (d2,1,'Cola',5,0.60) returning id into dl2;
  insert into stock_movement (branch_id, item_id, type, qty, created_by, delivery_order_line_id) values (1,1,'delivery_out',-5,52,dl2);
  perform pg_temp.refuses('11 Delivery', 'a failed delivery without a reason', format('update delivery_order set status = ''failed'' where id = %s', d2), 'check constraint');
  update delivery_order set status = 'failed', fail_reason = 'nobody home' where id = d2;
  insert into stock_movement (branch_id, item_id, type, qty, created_by, delivery_order_line_id) values (1,1,'delivery_return',5,52,dl2);
  perform pg_temp.ok('11 Delivery', 'A failed delivery: the goods are back in stock and the rider owes nothing', pg_temp.stock(1,1) = before and not exists (select 1 from v_rider_cash where rider_id = 2));
end $$;

-- ---------------------------------------------------------------------------
do $$
declare m bigint; k bigint; n1 int; n2 int; sl bigint;
begin
  select min(id) into sl from sale_line;
  insert into markdown (branch_id, code, item_id, kind, value_type, value, list_price, from_date, to_date, status, created_by) values (1,'MD0001',1,'sticker','price',0.40,0.60,'2026-12-11','2026-12-12','active',11) returning id into m;
  insert into markdown_sticker (markdown_id, no) values (m,1) returning id into k;
  update markdown_sticker set sale_line_id = sl where id = k and sale_line_id is null; get diagnostics n1 = row_count;
  update markdown_sticker set sale_line_id = sl where id = k and sale_line_id is null; get diagnostics n2 = row_count;
  perform pg_temp.ok('12 Discount', 'A discount sticker works one time only', n1 = 1 and n2 = 0);

  insert into payroll_payment (person_id, period_start, period_end, net_usd, method, paid_by) values (21,'2026-12-01','2026-12-31',280,'bank',1);
  perform pg_temp.refuses('13 Salary', 'paying the same person twice for the same month', $q$insert into payroll_payment (person_id, period_start, period_end, net_usd, method, paid_by) values (21,'2026-12-01','2026-12-31',280,'cash',1)$q$, 'payroll_payment_person_id');
end $$;

-- ---------------------------------------------------------------------------
do $$ begin
  insert into audit_log (person_id, action) values (1,'test');
  insert into idempotency_key (key, person_id, endpoint, request_hash) values ('11111111-1111-1111-1111-111111111111',21,'/sale','h1');
  perform pg_temp.refuses('14 Safety', 'editing the audit log', 'update audit_log set action = ''x''', 'history.locked');
  perform pg_temp.refuses('14 Safety', 'deleting the audit log', 'delete from audit_log', 'history.locked');
  perform pg_temp.refuses('14 Safety', 'emptying the audit log', 'truncate audit_log', 'history.locked');
  perform pg_temp.refuses('14 Safety', 'editing the stock history', 'update stock_movement set qty = 0', 'history.locked');
  perform pg_temp.refuses('14 Safety', 'changing the stock number by hand', 'update stock_balance set on_hand = 9999', 'stock.locked');
  perform pg_temp.refuses('14 Safety', 'a stock movement without a document', $q$insert into stock_movement (branch_id, item_id, type, qty, created_by) values (1,1,'adjust',-5,11)$q$, 'stock_movement_has_source');
  perform pg_temp.refuses('14 Safety', 'the same tap sent twice', $q$insert into idempotency_key (key, person_id, endpoint, request_hash) values ('11111111-1111-1111-1111-111111111111',21,'/sale','h1')$q$, 'idempotency_key_pkey');
  perform pg_temp.refuses('14 Safety', 'a finished tap without a finish time', $q$insert into idempotency_key (key, person_id, endpoint, request_hash, status) values ('22222222-2222-2222-2222-222222222222',21,'/sale','h2','done')$q$, 'idempotency_key_check');
  perform pg_temp.ok('14 Safety', 'Receipt numbers go 1, 2, 3', array[next_number('t','d'), next_number('t','d'), next_number('t','d')] = array[1,2,3]);
  perform pg_temp.ok('14 Safety', 'After all flows: every stock number equals the sum of its history',
    not exists (select 1 from stock_balance b where on_hand <> (select sum(qty) from stock_movement m where m.branch_id = b.branch_id and m.item_id = b.item_id)));
end $$;

-- ---------------------------------------------------------------------------
-- 17 Money and documents. Never deleted; a paid receipt and a payment never change (only voided).
do $$
declare s bigint; p bigint; v boolean; e text := ''; c bigint; l bigint; pk bigint;
begin
  s := (select min(id) from sale where status = 'completed');
  p := (select min(id) from payment where voided_at is null);
  perform pg_temp.refuses('17 Documents', 'deleting a paid receipt', format('delete from sale where id = %s', s), 'document.locked');
  perform pg_temp.refuses('17 Documents', 'deleting a line of a receipt', format('delete from sale_line where sale_id = %s', s), 'document.locked');
  perform pg_temp.refuses('17 Documents', 'changing the total of a paid receipt', format('update sale set list_usd = list_usd - 1, total_usd = total_usd - 1 where id = %s', s), 'sale.locked');
  perform pg_temp.refuses('17 Documents', 'changing the price on a receipt line', format('update sale_line set unit_price = 0 where sale_id = %s', s), 'document.locked');
  perform pg_temp.refuses('17 Documents', 'deleting a payment', format('delete from payment where id = %s', p), 'document.locked');
  perform pg_temp.refuses('17 Documents', 'changing the amount of a payment', format('update payment set amount = 1, amount_usd = 1 where id = %s', p), 'payment.locked');
  perform pg_temp.refuses('17 Documents', 'emptying the payments', 'truncate payment', 'history.locked');
  perform pg_temp.refuses('17 Documents', 'deleting a shift', 'delete from shift where id = (select min(id) from shift)', 'document.locked');
  perform pg_temp.refuses('17 Documents', 'deleting a goods receipt', 'delete from goods_receipt where id = (select min(id) from goods_receipt)', 'document.locked');
  perform pg_temp.refuses('17 Documents', 'deleting a line of a posted count', 'delete from stock_count_line where count_id = (select min(id) from stock_count where status = ''posted'')', 'document.locked');

  -- A payment can be voided once, with a reason; after that it never changes. (Undone afterwards so later checks see the same data.)
  begin
    update payment set voided_at = now(), voided_by = 1, void_reason = 'test' where id = p;
    v := (select voided_at is not null from payment where id = p);
    begin
      update payment set void_reason = 'changed' where id = p;
    exception when others then e := sqlerrm;
    end;
    raise exception 'undo';
  exception when others then null;
  end;
  perform pg_temp.ok('17 Documents', 'A payment can be voided with a reason', v);
  perform pg_temp.ok('17 Documents', 'A voided payment cannot change again', e like '%payment.locked%', e);

  -- A draft line may still be removed.
  insert into stock_count (branch_id, no, kind, business_date, status, created_by) values (1,'CNT-DRAFT','cycle','2026-12-12','draft',11) returning id into c;
  insert into stock_count_line (count_id, item_id, expected_qty) values (c,1,10) returning id into l;
  delete from stock_count_line where id = l;
  perform pg_temp.ok('17 Documents', 'A line of a draft count can still be removed', not exists (select 1 from stock_count_line where id = l));

  -- Barcodes: one code finds exactly one thing.
  insert into item_barcode (company_id, code, item_id) values (1,'8850005',1);
  insert into item_pack (item_id, name, qty) values (1,'case',24) returning id into pk;
  insert into item_barcode (company_id, code, item_id, pack_id) values (1,'8850005-24',1,pk);
  perform pg_temp.refuses('17 Documents', 'the same barcode on two products', $q$insert into item_barcode (company_id, code, item_id) values (1,'8850005',6)$q$, 'item_barcode_pkey');
  perform pg_temp.refuses('17 Documents', 'a pack barcode pointing to another product''s pack', format($q$insert into item_barcode (company_id, code, item_id, pack_id) values (1,'8895001-24',6,%s)$q$, pk), 'item_barcode_pack_id');
  perform pg_temp.ok('17 Documents', 'A scan of the case barcode finds the case of 24',
    (select p2.qty from item_barcode b join item_pack p2 on p2.id = b.pack_id where b.company_id = 1 and b.code = '8850005-24') = 24);
  perform pg_temp.ok('17 Documents', 'VAT is 0 until the client confirms registration', (select vat_rate from company where id = 1) = 0);
end $$;


-- ---------------------------------------------------------------------------
-- 15 Database rights. The API user must not be able to do the dangerous things, even with a bug.
grant all on result to public;
set local role bms_app;
do $$ declare ad bigint; al bigint; before numeric; begin
  perform pg_temp.refuses('15 Rights', 'API user changing stock_balance', 'update stock_balance set on_hand = 9999', 'permission denied');
  perform pg_temp.refuses('15 Rights', 'API user inserting into stock_balance', 'insert into stock_balance (branch_id, item_id, on_hand) values (3,3,5)', 'permission denied');
  perform pg_temp.refuses('15 Rights', 'API user editing the stock history', 'update stock_movement set qty = 0', 'permission denied');
  perform pg_temp.refuses('15 Rights', 'API user deleting the audit log', 'delete from audit_log', 'permission denied');
  perform pg_temp.refuses('15 Rights', 'API user changing an approval decision', 'update approval_decision set decision = ''approve''', 'permission denied');
  perform pg_temp.refuses('15 Rights', 'API user emptying a table', 'truncate sale', 'permission denied');
  perform pg_temp.refuses('15 Rights', 'API user deleting a receipt', 'delete from sale where id = (select min(id) from sale)', 'permission denied');
  perform pg_temp.refuses('15 Rights', 'API user deleting a payment', 'delete from payment where id = (select min(id) from payment)', 'permission denied');
  perform pg_temp.refuses('15 Rights', 'API user editing a receipt line', 'update sale_line set unit_price = 0', 'permission denied');
  perform pg_temp.refuses('15 Rights', 'API user changing the structure', 'drop table sale cascade', 'must be owner');
  perform pg_temp.refuses('15 Rights', 'API user creating a table', 'create table hack (id int)', 'permission denied');
  before := pg_temp.stock(4,2);
  insert into stock_adjustment (branch_id, no, kind, status, created_by) values (4,'A-RIGHTS','adjust','posted',32) returning id into ad;
  insert into stock_adjustment_line (adjustment_id, item_id, qty, reason_id) values (ad,2,-1,1) returning id into al;
  insert into stock_movement (branch_id, item_id, type, qty, created_by, adjustment_line_id) values (4,2,'adjust',-1,32,al);
  perform pg_temp.ok('15 Rights', 'API user can still post stock through stock_movement', pg_temp.stock(4,2) = before - 1);
  perform pg_temp.ok('15 Rights', 'API user can read passwords for sign-in', exists (select 1 from person where password_hash is not null));
end $$;
reset role;
set local role bms_readonly;
do $$ begin
  perform pg_temp.refuses('15 Rights', 'report user reading password hashes', 'select password_hash from person', 'permission denied');
  perform pg_temp.refuses('15 Rights', 'report user reading PINs', 'select pin_hmac from person', 'permission denied');
  perform pg_temp.refuses('15 Rights', 'report user writing', 'update item set name = ''x''', 'permission denied');
  perform pg_temp.ok('15 Rights', 'report user can read sales', (select count(*) from sale) >= 0);
  perform pg_temp.ok('15 Rights', 'report user can read people without secrets', (select count(id) from person) > 0);
end $$;
reset role;

-- ---------------------------------------------------------------------------
-- 16 Data quality. The checks must be quiet on the data above, and must shout when the data is wrong.
do $$ begin
  perform pg_temp.ok('16 Data quality', 'no error found in the data made by all flows above', not exists (select 1 from bms_data_quality() where severity = 'error' and bad_rows > 0),
    (select string_agg(check_name || ' = ' || bad_rows || ' (' || example || ')', '; ') from bms_data_quality() where severity = 'error' and bad_rows > 0));
  -- Plant wrong data the way a bad import would: with the rules switched off for this transaction.
  set local session_replication_role = replica;
  update stock_balance set on_hand = on_hand + 7 where branch_id = 1 and item_id = 1;
  update sale set list_usd = list_usd + 1, total_usd = total_usd + 1 where id = (select min(id) from sale);
  update payment set amount_usd = amount_usd + 5 where id = (select min(id) from payment where currency = 'USD');
  update sale set sold_at = now() + interval '3 days' where id = (select max(id) from sale);
  insert into file (company_id, name, mime, size_bytes, storage_key, uploaded_by) values (1, 'virus.exe', 'application/x-msdownload', 10, 'k-bad', 1);
  set local session_replication_role = origin;
  perform pg_temp.ok('16 Data quality', 'finds a stock number that is not the sum of its history', exists (select 1 from bms_data_quality() where check_name like 'stock number differs%' and bad_rows >= 1));
  perform pg_temp.ok('16 Data quality', 'finds a receipt that does not equal its lines', exists (select 1 from bms_data_quality() where check_name like 'receipt total differs%' and bad_rows >= 1));
  perform pg_temp.ok('16 Data quality', 'finds a payment whose USD value is wrong', exists (select 1 from bms_data_quality() where check_name like 'payment USD value%' and bad_rows >= 1));
  perform pg_temp.ok('16 Data quality', 'finds a sale in the future', exists (select 1 from bms_data_quality() where check_name = 'date in the future' and bad_rows >= 1));
  perform pg_temp.ok('16 Data quality', 'finds a file type we do not allow', exists (select 1 from bms_data_quality() where check_name like 'file with an empty key%' and bad_rows >= 1));
end $$;

select flow, case when ok then 'ok' else 'FAIL' end as result, what, case when ok then '' else detail end as detail from result order by no;
select count(*) filter (where ok) as passed, count(*) filter (where not ok) as failed from result;

rollback;
