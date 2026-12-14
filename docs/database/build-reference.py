"""Builds database-reference.md from schema.sql.

Run from docs/database after every schema change:  python build-reference.py
(Python 3.10 or newer, no packages needed.)
"""
import os, re, sys
from collections import OrderedDict, defaultdict

here = os.path.dirname(os.path.abspath(__file__))
src = open(sys.argv[1] if len(sys.argv) > 1 else os.path.join(here, 'schema.sql'), encoding='utf-8').read()
out_path = sys.argv[2] if len(sys.argv) > 2 else os.path.join(here, 'database-reference.md')

AREAS = OrderedDict([
    ('03-setup', ('Set up', 'The company, its sites, roles and rules')),
    ('01-account', ('People and sign-in', 'Who can sign in, where, and on which till')),
    ('00-system', ('System', 'Files, document numbers, double-tap protection')),
    ('04-catalog', ('Products', 'What is sold, for how much, and what a dish is made of')),
    ('05-purchase', ('Buying', 'Order, receive, check the bill, pay the supplier')),
    ('06-stock', ('Stock', 'Every piece that comes in or goes out, at every site')),
    ('07-sale', ('Till', 'Shifts, receipts, payments and cash')),
    ('08-restaurant', ('Restaurant', 'Tables, kitchen and split bills')),
    ('09-wholesale', ('Wholesale', 'Customers who pay later')),
    ('10-delivery', ('Delivery', 'Riders and cash on delivery')),
    ('11-control', ('Approvals and audit', 'Who asked, who approved, what happened')),
    ('12-people', ('Staff', 'Shifts, roster and salary')),
])
ON_CARD = {'company', 'branch', 'person', 'item', 'file', 'approval_request'}
KEYWORDS = {'not', 'null', 'default', 'primary', 'references', 'unique', 'check', 'generated', 'constraint'}


def balanced(s, i):
    """s[i] == '('; return index after the matching ')'."""
    depth, q = 0, False
    while i < len(s):
        ch = s[i]
        if ch == "'":
            q = not q
        elif not q:
            if ch == '(':
                depth += 1
            elif ch == ')':
                depth -= 1
                if depth == 0:
                    return i + 1
        i += 1
    raise ValueError('unbalanced')


def split_top(body):
    parts, depth, q, cur = [], 0, False, ''
    for ch in body:
        if ch == "'":
            q = not q
        if not q:
            if ch == '(':
                depth += 1
            elif ch == ')':
                depth -= 1
            elif ch == ',' and depth == 0:
                parts.append(cur)
                cur = ''
                continue
        cur += ch
    parts.append(cur)
    return [re.sub(r'\s+', ' ', p).strip() for p in parts if p.strip()]


def inner(expr):
    """'(a > 0)' -> 'a > 0'"""
    expr = expr.strip()
    return expr[1:-1].strip() if expr.startswith('(') and balanced(expr, 0) == len(expr) else expr


# ---------------------------------------------------------------- tables
tables = OrderedDict()
area = None
pos = 0
for m in re.finditer(r'^-- @area (\S+)|^create table (\w+) \(', src, re.M):
    if m.group(1):
        area = m.group(1)
        continue
    name = m.group(2)
    start = m.end() - 1
    end = balanced(src, start)
    body = src[start + 1:end - 1]
    t = {'name': name, 'area': area, 'cols': OrderedDict(), 'pk': [], 'uniques': [], 'checks': [], 'fks': [],
         'indexes': [], 'triggers': [], 'comment': '', 'line': src.count('\n', 0, m.start()) + 1}
    for item in split_top(body):
        low = item.lower()
        first = low.split()[0]
        if first in ('primary', 'unique', 'foreign', 'check', 'constraint'):
            if low.startswith('primary key'):
                t['pk'] = [c.strip() for c in inner(item[len('primary key'):]).split(',')]
            elif low.startswith('unique'):
                nnd = 'nulls not distinct' in low
                cols = inner(item[item.index('('):])
                t['uniques'].append({'cols': [c.strip() for c in cols.split(',')], 'where': None, 'nnd': nnd, 'name': None})
            elif low.startswith('foreign key'):
                fm = re.match(r'foreign key \(([^)]*)\) references (\w+)(?: \(([^)]*)\))?', item)
                t['fks'].append({'cols': [c.strip() for c in fm.group(1).split(',')], 'to': fm.group(2),
                                 'to_cols': [c.strip() for c in (fm.group(3) or 'id').split(',')]})
            else:
                cm = re.match(r'(?:constraint (\w+) )?check (.*)$', item)
                t['checks'].append({'name': cm.group(1), 'expr': inner(cm.group(2))})
            continue
        # a column
        toks = item.split(' ')
        cname = toks[0]
        i = 1
        typ = []
        while i < len(toks) and toks[i].lower() not in KEYWORDS:
            typ.append(toks[i])
            i += 1
        rest = ' '.join(toks[i:])
        col = {'name': cname, 'type': ' '.join(typ), 'notnull': False, 'default': None, 'pk': False, 'unique': False,
               'ref': None, 'checks': [], 'generated': None, 'identity': False, 'comment': ''}
        r = rest
        if re.search(r'\bnot null\b', r):
            col['notnull'] = True
        if 'generated by default as identity' in r:
            col['identity'] = True
            col['notnull'] = True
        gm = re.search(r'generated always as ', r)
        if gm:
            s = gm.end()
            e = balanced(r, s)
            col['generated'] = inner(r[s:e])
        dm = re.search(r"\bdefault ('(?:[^']|'')*'|[\w.]+\(\)|[-\w.]+)", r)
        if dm:
            col['default'] = dm.group(1)
        if 'primary key' in r:
            col['pk'] = True
            col['notnull'] = True
            t['pk'] = [cname]
        if re.search(r'\bunique\b', r):
            col['unique'] = True
            t['uniques'].append({'cols': [cname], 'where': None, 'nnd': False, 'name': None})
        rm = re.search(r'references (\w+)(?: \((\w+)\))?', r)
        if rm:
            col['ref'] = rm.group(1)
            t['fks'].append({'cols': [cname], 'to': rm.group(1), 'to_cols': [rm.group(2) or 'id']})
        for cm in re.finditer(r'\bcheck ', r):
            s = cm.end()
            e = balanced(r, s)
            col['checks'].append(inner(r[s:e]))
        t['cols'][cname] = col
    tables[name] = t

# ---------------------------------------------------------------- alter table add foreign key
for m in re.finditer(r'^alter table (\w+)\s+add foreign key \((\w+)\) references (\w+);', src, re.M):
    t = tables[m.group(1)]
    t['fks'].append({'cols': [m.group(2)], 'to': m.group(3), 'to_cols': ['id'], 'later': True})
    t['cols'][m.group(2)]['ref'] = m.group(3)

# ---------------------------------------------------------------- comments
def unq(s):
    return s.replace("''", "'")

for m in re.finditer(r"^comment on (table|column|view) ([\w.]+) is '((?:[^']|'')*)';", src, re.M):
    kind, target, text = m.group(1), m.group(2), unq(m.group(3))
    if kind == 'column':
        tn, cn = target.split('.')
        tables[tn]['cols'][cn]['comment'] = text
    elif kind == 'table':
        tables[target]['comment'] = text

# ---------------------------------------------------------------- indexes
for m in re.finditer(r"^create (unique )?index (?:(\w+)\s+)?on (\w+) \(", src, re.M):
    s = m.end() - 1
    e = balanced(src, s)
    cols = re.sub(r'\s+', ' ', src[s + 1:e - 1]).strip()
    tail = src[e:src.index(';', e)].strip()
    where = tail[len('where '):].strip() if tail.startswith('where') else None
    tn = m.group(3)
    entry = {'unique': bool(m.group(1)), 'name': m.group(2), 'cols': cols, 'where': where}
    tables[tn]['indexes'].append(entry)

# ---------------------------------------------------------------- triggers
FUNC_MEANING = {
    'block_change': 'refuses the change: history can only be added to',
    'block_delete': 'refuses the delete: void or cancel it instead',
    'block_delete_unless_draft': 'refuses the delete unless the parent document is still a draft',
    'guard_sale': 'a paid receipt cannot change, only go from completed to voided',
    'block_update': 'refuses any update after the row is saved',
    'guard_payment': 'a payment cannot change, only be voided once with a reason',
    'post_stock_movement': 'updates stock_balance (on hand and average cost) in the same transaction, and refuses double cuts',
    'block_manual_balance': 'refuses a direct change: stock changes only through stock_movement',
    'post_approval_decision': 'refuses self-approval and a second decision, then closes the request',
    'guard_approval_request': 'a gate request starts as pending, and a decided request cannot change',
}
for m in re.finditer(r"^create trigger (\w+) (before [\w ]+?) on (\w+) for each (row|statement) execute function (\w+)\(\);", src, re.M):
    tables[m.group(3)]['triggers'].append({'name': m.group(1), 'when': m.group(2), 'fn': m.group(5)})
for m in re.finditer(r"foreach t in array array\[(.*?)\] loop(.*?)end loop", src, re.S):
    names = re.findall(r"'(\w+)'", m.group(1))
    for f in re.finditer(r"'create trigger %I (before [\w ]+?) on %I for each (\w+) execute function (\w+)\(\)', t \|\| '(\w+)'", m.group(2)):
        for n in names:
            tables[n]['triggers'].append({'name': n + f.group(4), 'when': f.group(1), 'fn': f.group(3)})

# ---------------------------------------------------------------- views
views = []
for m in re.finditer(r'^create view (\w+) as\n(.*?);\ncomment on view \1 is \'((?:[^\']|\'\')*)\';', src, re.M | re.S):
    views.append({'name': m.group(1), 'sql': m.group(2).rstrip(), 'comment': unq(m.group(3))})

# ---------------------------------------------------------------- rights of the API user
grants_sql = src[src.index('-- Who may do what in the database'):]
no_rights = defaultdict(set)
for m in re.finditer(r'^revoke ([\w, ]+?) on ([\w,\s]+?) from bms_app;', grants_sql, re.M):
    privs = [p.strip() for p in m.group(1).split(',')]
    if m.group(2).startswith('all tables'):
        continue
    for tn in re.split(r'[,\s]+', m.group(2).strip()):
        if tn:
            no_rights[tn].update(privs)

# ---------------------------------------------------------------- relationships
incoming = defaultdict(list)
for t in tables.values():
    for fk in t['fks']:
        incoming[fk['to']].append((t['name'], fk))

# ---------------------------------------------------------------- helpers for output
TS = [
    (r'^bigint$', 'string', 'TypeORM returns bigint as text'),
    (r'^(int|smallint)$', 'number', ''),
    (r'^numeric', 'string', 'exact decimal, returned as text; never parseFloat for money'),
    (r'^text$', 'string', ''),
    (r'^boolean$', 'boolean', ''),
    (r'^timestamptz$', 'Date', ''),
    (r'^date$', 'string', 'YYYY-MM-DD'),
    (r'^time$', 'string', 'HH:MM:SS'),
    (r'^jsonb$', 'object', ''),
    (r'^bytea$', 'Buffer', ''),
    (r'^inet$', 'string', ''),
    (r'^uuid$', 'string', ''),
]

def ts_type(pg):
    for pat, ts, _ in TS:
        if re.match(pat, pg):
            return ts
    return '?'

def esc(s):
    return s.replace('|', '\\|').replace('\n', ' ')

def code(s):
    s = esc(s)
    return '`' + s + '`' if s else ''

def is_unique_single(t, col):
    for u in t['uniques']:
        if u['cols'] == [col] and not u['where']:
            return True
    for ix in t['indexes']:
        if ix['unique'] and ix['cols'] == col and not ix['where']:
            return True
    return t['pk'] == [col]

def anchor(name):
    return name

def tlink(name):
    return f'[{name}](#{anchor(name)})' if name in tables else f'`{name}`'

lines = []
w = lines.append

# ---------------------------------------------------------------- header
w('# BMS database reference')
w('')
w('Every table of the BMS database: columns, data types, validation rules, relationships, indexes and protection triggers.')
w('')
w('> **Generated from [schema.sql](schema.sql).** Do not edit this file by hand: change `schema.sql`, run `npm run check`, then `python build-reference.py`.')
w('> For the picture, open [diagram.html](diagram.html). For the decisions and test results, read [README.md](README.md).')
w('')
n_cols = sum(len(t['cols']) for t in tables.values())
n_fk = sum(len(t['fks']) for t in tables.values())
n_ix = sum(len(t['indexes']) for t in tables.values())
n_trg = sum(len(t['triggers']) for t in tables.values())
w('| Tables | Columns | Foreign keys | Extra indexes | Triggers | Views |')
w('|---:|---:|---:|---:|---:|---:|')
w(f'| {len(tables)} | {n_cols} | {n_fk} | {n_ix} | {n_trg} | {len(views)} |')
w('')
w('Database: PostgreSQL 15 or newer (tested on 18). One database = one company.')
w('')

# ---------------------------------------------------------------- contents
w('## Contents')
w('')
w('1. [How to read this document](#how-to-read-this-document)')
w('2. [Rules that apply to every table](#rules-that-apply-to-every-table)')
w('3. [Data types and their TypeScript type](#data-types-and-their-typescript-type)')
w('4. [All tables by area](#all-tables-by-area)')
for i, (aid, (title, _)) in enumerate(AREAS.items(), 1):
    w(f'   {i}. [{title}](#area-{aid})')
w('5. [Views](#views)')
w('6. [Functions and triggers](#functions-and-triggers)')
w('7. [Database users and rights](#database-users-and-rights)')
w('')

# ---------------------------------------------------------------- how to read
w('## How to read this document')
w('')
w('Each table has:')
w('')
w('- **Columns**: name, PostgreSQL type, TypeScript type in the API, required or not, default, key, the rule the database checks, and the note from the schema.')
w('- **Keys and unique rules**: the primary key and every unique rule. A unique rule with **where** only applies to rows that match it (a *partial* unique index).')
w('- **Table checks**: rules that use more than one column.')
w('- **Relationships**: the tables it points to (foreign keys) and the tables that point to it.')
w('- **Indexes**: extra indexes for searching. Primary keys and unique rules already have their own index.')
w('- **Protection**: triggers and rights that refuse a change even if the API has a bug.')
w('')
w('| Mark | Meaning |')
w('|---|---|')
w('| **PK** | Primary key |')
w('| **FK → t** | Foreign key to table t (to its `id` unless another column is named) |')
w('| **UQ** | Unique on its own |')
w('| ✓ in *Required* | `not null`: the database refuses an empty value |')
w('| *auto* | Identity number the database gives (`generated by default as identity`) |')
w('| *computed* | The database calculates it (`generated always as ... stored`); never write it |')
w('')

# ---------------------------------------------------------------- house rules
w('## Rules that apply to every table')
w('')
w('From the head of `schema.sql` and the design decisions:')
w('')
w('| Rule | What it means for the code |')
w('|---|---|')
w('| One database = one company | Company-wide tables have `company_id`; site tables have `branch_id`. A second client gets a second database. |')
w('| Money is `numeric`, never float | USD has 2 decimals, KHR has 0, purchase price and cost have 4 to 6. Use the shared money helper in `contract/`. |')
w('| Time is `timestamptz` | `business_date` is the working day (Cambodia time, `Asia/Phnom_Penh`): a night shift that ends after midnight belongs to the day it started. |')
w('| Nothing is deleted | Master data is switched off with `is_active`; documents change `status` (void, cancel). Triggers refuse deletes on documents and money. |')
w('| Documents keep a copy | A line stores the name, price and cost it used (`item_name`, `unit_price`, `unit_cost`), so old papers never change. |')
w('| Ids | `bigint generated by default as identity`. After importing rows with fixed ids, reset the counter with `setval` (see README section 7). |')
w('| Stock | Nobody edits a stock number. Every change is one row in `stock_movement`; the database updates `stock_balance`. Only `shared/stock-ledger` writes movements. |')
w('| Free text | Optional text columns are `not null default \'\'` (empty string, not null), so the API never has to check for both. |')
w('')

# ---------------------------------------------------------------- types
w('## Data types and their TypeScript type')
w('')
w('| PostgreSQL type | Used for | TypeScript in the API | Note |')
w('|---|---|---|---|')
usage = defaultdict(int)
for t in tables.values():
    for c in t['cols'].values():
        usage[re.sub(r'\(.*', '', c['type'])] += 1
TYPE_USE = {
    'bigint': 'ids and links to other tables', 'int': 'counters, sort order, line numbers', 'smallint': 'small codes (day of week, +1/-1)',
    'numeric': 'money, quantities, rates', 'text': 'names, codes, statuses, notes', 'boolean': 'yes/no switches',
    'timestamptz': 'moments in time', 'date': 'business days, due dates', 'time': 'shift start and end',
    'jsonb': 'flexible data (cart, payload, before/after)', 'bytea': 'scrambled secrets (PIN, 2FA)', 'inet': 'IP address', 'uuid': 'idempotency keys',
}
for base in ['bigint', 'int', 'smallint', 'numeric', 'text', 'boolean', 'timestamptz', 'date', 'time', 'jsonb', 'bytea', 'inet', 'uuid']:
    if usage.get(base):
        note = next((n for p, _, n in TS if re.match(p, base)), '')
        w(f'| `{base}` ({usage[base]} columns) | {TYPE_USE[base]} | `{ts_type(base)}` | {note} |')
w('')
w('Numeric sizes used: `numeric(12,2)` USD amounts and prices, `numeric(14,0)` KHR amounts, `numeric(14,4)` quantities, '
  '`numeric(12,4)` purchase prices, `numeric(14,6)` costs, `numeric(10,2)` exchange rates, `numeric(5,2)` percents, `numeric(9,6)` map coordinates.')
w('')

# ---------------------------------------------------------------- overview
w('## All tables by area')
w('')
w('| Area | Table | What it holds |')
w('|---|---|---|')
for aid, (title, _) in AREAS.items():
    for t in tables.values():
        if t['area'] == aid:
            w(f'| {title} | {tlink(t["name"])} | {esc(t["comment"])} |')
w('')

# ---------------------------------------------------------------- per area
def card(rel, nullable, unique):
    left = '||'
    right = ('o|' if unique else 'o{')
    return ('|o' if nullable else '||') + '--' + right

for aid, (title, note) in AREAS.items():
    own = [t for t in tables.values() if t['area'] == aid]
    w(f'<a id="area-{aid}"></a>')
    w('')
    w(f'## {title}')
    w('')
    w(f'{note}. Tables: ' + ', '.join(tlink(t['name']) for t in own) + '.')
    w('')
    # mermaid diagram of the area
    own_names = {t['name'] for t in own}
    edges = []
    for t in own:
        for fk in t['fks']:
            to = fk['to']
            if to == 'company':
                continue
            if to in ON_CARD and to not in own_names:
                continue
            col = fk['cols'][0] if len(fk['cols']) == 1 else ', '.join(fk['cols'])
            c = t['cols'][fk['cols'][0]]
            nullable = not c['notnull']
            unique = len(fk['cols']) == 1 and is_unique_single(t, fk['cols'][0])
            edges.append(f'    {to} {card(None, nullable, unique)} {t["name"]} : "{col}"')
    if edges:
        w('```mermaid')
        w('erDiagram')
        for e in edges:
            w(e)
        w('```')
        w('')
        w('*Lines to `company`, and to `branch`, `person`, `item`, `file` and `approval_request` from other areas, are left out so the picture stays readable. Every link is in the tables below.*')
        w('')

    for t in own:
        name = t['name']
        w(f'### {name}')
        w('')
        w(f'{t["comment"]}')
        w('')
        pk = t['pk']
        w(f'Primary key: `{", ".join(pk)}`' + (' · ' + f'[schema.sql line {t["line"]}](schema.sql#L{t["line"]})'))
        w('')
        w('| Column | Type | TS | Required | Default | Key | Rule | Note |')
        w('|---|---|---|:-:|---|---|---|---|')
        for c in t['cols'].values():
            keys = []
            if c['name'] in pk:
                keys.append('**PK**')
            fk = next((f for f in t['fks'] if c['name'] in f['cols']), None)
            if fk:
                target = fk['to'] if fk['to_cols'] == ['id'] or len(fk['cols']) > 1 else f"{fk['to']}.{fk['to_cols'][0]}"
                keys.append(f'FK → {tlink(fk["to"])}' + ('' if target == fk['to'] else f' ({fk["to_cols"][fk["cols"].index(c["name"])]})'))
            if c['unique']:
                keys.append('UQ')
            default = 'auto' if c['identity'] else ('*computed*' if c['generated'] else code(c['default'] or ''))
            rules = [code(x) for x in c['checks']]
            if c['generated']:
                rules.append('= ' + code(c['generated']))
            w(f'| `{c["name"]}` | `{c["type"]}` | {ts_type(re.sub(r"\(.*", "", c["type"]))} | {"✓" if c["notnull"] else ""} | {default} | '
              f'{" ".join(keys)} | {"<br>".join(rules)} | {esc(c["comment"])} |')
        w('')

        extra_uniques = [u for u in t['uniques'] if len(u['cols']) > 1 or u['nnd']]
        uix = [ix for ix in t['indexes'] if ix['unique']]
        if extra_uniques or uix:
            w('**Unique rules**')
            w('')
            for u in extra_uniques:
                w(f'- `({", ".join(u["cols"])})`' + (' — `nulls not distinct`: two empty values also count as the same' if u['nnd'] else ''))
            for ix in uix:
                w(f'- `{ix["name"] or "(unnamed)"}`: `({esc(ix["cols"])})`' + (f' where `{esc(ix["where"])}`' if ix['where'] else ''))
            w('')

        if t['checks']:
            w('**Table checks**')
            w('')
            for ck in t['checks']:
                w(f'- ' + (f'`{ck["name"]}`: ' if ck['name'] else '') + f'`{esc(ck["expr"])}`')
            w('')

        outs = t['fks']
        ins = incoming.get(name, [])
        if outs or ins:
            w('**Relationships**')
            w('')
            if outs:
                parts = []
                for fk in outs:
                    c = t['cols'][fk['cols'][0]]
                    kind = 'one-to-one' if len(fk['cols']) == 1 and is_unique_single(t, fk['cols'][0]) else 'many-to-one'
                    opt = 'optional' if not c['notnull'] else 'required'
                    tc = '' if fk['to_cols'] == ['id'] else f' ({", ".join(fk["to_cols"])})'
                    parts.append(f'- `{", ".join(fk["cols"])}` → {tlink(fk["to"])}{tc}: {kind}, {opt}')
                w('Points to:')
                w('')
                lines.extend(parts)
                w('')
            if ins:
                w('Used by: ' + ', '.join(f'{tlink(src_t)}.`{", ".join(fk["cols"])}`' for src_t, fk in ins))
                w('')

        nix = [ix for ix in t['indexes'] if not ix['unique']]
        if nix:
            w('**Indexes**')
            w('')
            for ix in nix:
                w(f'- `({esc(ix["cols"])})`' + (f' where `{esc(ix["where"])}`' if ix['where'] else ''))
            w('')

        prot = []
        for tr in t['triggers']:
            meaning = 'refuses emptying the whole table' if 'truncate' in tr['when'] else FUNC_MEANING.get(tr['fn'], tr['fn'])
            prot.append(f'- Trigger `{tr["name"]}` ({tr["when"]}): {meaning}.')
        if name in no_rights:
            prot.append(f'- The API user `bms_app` has no **{", ".join(sorted(no_rights[name]))}** right on this table.')
        if name == 'person':
            prot.append('- The report user `bms_readonly` cannot read `password_hash`, `pin_hmac`, `pin_set_at`, `two_factor_enc`, `photo_file_id`, `failed_logins` or `locked_until`.')
        if prot:
            w('**Protection**')
            w('')
            lines.extend(prot)
            w('')

# ---------------------------------------------------------------- views
w('## Views')
w('')
w('Numbers that are always calculated, never stored. Read them; never copy their result into a table.')
w('')
w('| View | What it gives |')
w('|---|---|')
for v in views:
    w(f'| [{v["name"]}](#{anchor(v["name"])}) | {esc(v["comment"])} |')
w('')
for v in views:
    w(f'### {v["name"]}')
    w('')
    w(v['comment'])
    w('')
    w('```sql')
    w(v['sql'])
    w('```')
    w('')

# ---------------------------------------------------------------- functions
w('## Functions and triggers')
w('')
w('| Function | Used by | What it does |')
w('|---|---|---|')
used = defaultdict(set)
for t in tables.values():
    for tr in t['triggers']:
        used[tr['fn']].add(t['name'])
w('| `next_number(name, period)` | the API | Gives the next receipt, invoice or PO number from `number_sequence`, locked while in use: no gaps, no doubles. |')
for fn, meaning in FUNC_MEANING.items():
    users = sorted(used.get(fn, []))
    w(f'| `{fn}()` | {", ".join(tlink(u) for u in users)} | {meaning[0].upper() + meaning[1:]}. |')
w('')
w('Error messages start with a key the API maps to Khmer text: `history.locked`, `document.locked`, `sale.locked`, `payment.locked`, '
  '`stock.no_stock_item`, `stock.already_cut`, `stock.already_made`, `stock.not_enough`, `stock.bad_cost_adjust`, `stock.locked`, '
  '`approval.already_decided`, `approval.self`, `approval.no_decision`, `approval.locked`.')
w('')

# ---------------------------------------------------------------- rights
w('## Database users and rights')
w('')
w('| User | Who uses it | Can | Cannot |')
w('|---|---|---|---|')
w('| table owner | migrations only | everything | (never give it to the API: an owner can switch the protections off) |')
w('| `bms_app` | the API, through a login made at install (`create role bms_api login password \'...\' in role bms_app`) | read, insert, update; delete only draft lines | truncate any table; change `stock_balance`; update or delete history; delete documents and money; update `sale_line` |')
w('| `bms_readonly` | reports, data checks | read every table | read passwords, PINs and two-factor secrets in `person` |')
w('')
w('A table added later by a migration gets the normal `bms_app` rights. If it is history, lock it by hand in the same migration.')
w('')

open(out_path, 'w', encoding='utf-8', newline='\n').write('\n'.join(lines))
print('tables', len(tables), 'cols', n_cols, 'fks', n_fk, 'indexes', n_ix, 'triggers', n_trg, 'views', len(views))
missing = [t['name'] for t in tables.values() if t['area'] not in AREAS]
print('no area:', missing)
nocomment = [t['name'] for t in tables.values() if not t['comment']]
print('no comment:', nocomment)
