# Builds the SPC-BMS WMS import from tasks_*.py and plan.py.
# Writes: spc-bms-import.json (for the WMS session), spc-bms-tasks.md (review),
#         spc-bms-tasks.csv (for the Google Sheet).
# Run:  python -I -X utf8 build.py
import csv, json, sys, datetime, collections, pathlib, importlib

HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import common
from common import TASKS, USER_ID, SHORT, TAGS, TYPES, PRIORITIES, L, A, W, Q
importlib.import_module("tasks_m0_m1")
importlib.import_module("tasks_m2")
importlib.import_module("tasks_m3_screens")
importlib.import_module("tasks_m3")
importlib.import_module("tasks_m4_m6")
from plan import MILESTONES, ACTIVITIES

PROJECT_ID = "8e4f12ff-6f01-4070-bfee-4e2d769903e0"
WEEK1 = datetime.date(2026, 12, 11)          # Google Sheet Settings!B4
def week_start(w): return WEEK1 + datetime.timedelta(days=7 * (w - 1))
def week_end(w):   return week_start(w) + datetime.timedelta(days=6)

# ---------- checks ----------
errors = []
by_key = {}
for t in TASKS:
    if t["key"] in by_key: errors.append(f"duplicate key {t['key']}")
    by_key[t["key"]] = t
for t in TASKS:
    k = t["key"]
    if t["tag"] not in TAGS: errors.append(f"{k}: tag {t['tag']}")
    if t["type"] not in TYPES: errors.append(f"{k}: type {t['type']}")
    if t["priority"] not in PRIORITIES: errors.append(f"{k}: priority {t['priority']}")
    if t["owner"] not in USER_ID: errors.append(f"{k}: owner {t['owner']}")
    if t["activity"] not in ACTIVITIES: errors.append(f"{k}: activity {t['activity']}")
    if not (1 <= t["hours"] <= 10): errors.append(f"{k}: hours {t['hours']}")
    if not t["done"]: errors.append(f"{k}: no done-when")
    if len(t["title"]) > 255: errors.append(f"{k}: title too long")
    if t["tag"] in ("API", "Web") and not any(x in t["where"] for x in ("API", "Web", "Files")):
        errors.append(f"{k}: no folder in WHERE")
    for d in t["depends"]:
        if d not in by_key: errors.append(f"{k}: depends on unknown {d}")
        elif by_key[d]["week"] > t["week"]: errors.append(f"{k} (wk{t['week']}) depends on {d} (wk{by_key[d]['week']})")
    a = ACTIVITIES[t["activity"]]
    if not (a[2] <= t["week"] <= a[3]): errors.append(f"{k}: week {t['week']} outside activity {t['activity']} weeks {a[2]}-{a[3]}")
    # Team rule (13 Dec 2026): Winner and Sovannara build screens only; all API,
    # contract and API-test work belongs to Panhavorn or Brusmuny.
    backend = t["tag"] in ("API", "Contract") or (t["tag"] == "Test" and "API tests" in t["where"])
    if backend and t["owner"] in (W, Q): errors.append(f"{k}: backend task owned by a frontend developer")
    if t["tag"] == "Web" and t["owner"] not in (W, Q): errors.append(f"{k}: screen task owned by a backend developer")

# topological order (dependencies first), stable by week then key
order, seen, temp = [], set(), set()
def visit(k):
    if k in seen: return
    if k in temp: errors.append(f"dependency cycle at {k}"); return
    temp.add(k)
    for d in sorted(by_key[k]["depends"], key=lambda x: (by_key[x]["week"], x)) if k in by_key else []:
        if d in by_key: visit(d)
    temp.discard(k); seen.add(k); order.append(by_key[k])
for t in sorted(TASKS, key=lambda x: (x["week"], x["key"])):
    visit(t["key"])

if errors:
    print("ERRORS:"); [print(" -", e) for e in errors]; sys.exit(1)

# ---------- description ----------
WHERE_ORDER = ["API", "Web", "Endpoint", "Page", "Copy", "Files", "API tests", "Demo users", "Rules"]
def description(t):
    out = ["GOAL", t["goal"], "", "WHERE"]
    keys = [k for k in WHERE_ORDER if k in t["where"]] + [k for k in t["where"] if k not in WHERE_ORDER]
    for k in keys:
        out.append(f"{k:<9} {t['where'][k]}")
    if t["flow"]:
        out += ["", "FLOW"] + [f"{i}. {s}" for i, s in enumerate(t["flow"], 1)]
    if t["rules"]:
        out += ["", "RULES"] + [f"- {s}" for s in t["rules"]]
    out += ["", "DONE WHEN (also the checklist)"] + [f"- {s}" for s in t["done"]]
    if t["tests"]:
        out += ["", "TESTS"] + [f"- {s}" for s in t["tests"]]
    if t["depends"]:
        out += ["", "DEPENDS ON (finish these first)"]
        out += [f"{{{{{d}}}}}  {by_key[d]['title']}" for d in t["depends"]]
    if t["notin"]:
        out += ["", "NOT IN THIS TASK"] + [f"- {s}" for s in t["notin"]]
    out += ["", "TEAM RULES",
            "- Definition of Done: docs/technical-build-plan.md §8 (13 points).",
            "- Branch feat/<area>-<feature>, one pull request, CI green before merge."]
    if t["review"]:
        out.append("- API written by a frontend developer: Panhavorn or Brusmuny reviews before merge.")
    out += ["", f"Plan: {t['key']} · {ACTIVITIES[t['activity']][1]} · week {t['week']} ({week_start(t['week']):%d %b}–{week_end(t['week']):%d %b}) · est. {t['hours']} h"]
    return "\n".join(out)

def checklist(t):
    items = list(t["done"])
    if t["review"]:
        items.append("Reviewed by Panhavorn or Brusmuny")
    if t["tag"] in ("API", "Web", "DevOps", "Contract"):
        items.append("Merged to main and working on staging")
    return [i[:255] for i in items]

# ---------- import file ----------
act_by_ms = collections.defaultdict(list)
for k, a in ACTIVITIES.items():
    act_by_ms[a[0]].append(k)
data = {
    "project_id": PROJECT_ID,
    "made": "2026-12-13",
    "users": {SHORT[o]: USER_ID[o] for o in (L, A, W, Q)},
    "order": "1) activities  2) milestones with activity_ids  3) tasks in the listed order  4) summaries",
    "activities": [
        {"key": k, "title": a[1], "description": a[5] or "Tasks are written about two weeks before this starts.",
         "start_date": week_start(a[2]).isoformat(), "end_date": week_end(a[3]).isoformat(),
         "responsible_ids": [USER_ID[a[4]]], "milestone": a[0]}
        for k, a in ACTIVITIES.items()],
    "milestones": [
        {"key": k, "title": m[0], "description": m[1],
         "start_date": week_start(m[2]).isoformat(), "end_date": week_end(m[3]).isoformat(),
         "responsible_ids": [USER_ID[m[4]]], "activities": act_by_ms[k]}
        for k, m in MILESTONES.items()],
    "tasks": [
        {"key": t["key"], "activity": t["activity"], "title": t["title"],
         "description": description(t), "type": t["type"], "priority": t["priority"],
         "tags": [t["tag"]], "assignee_ids": [USER_ID[t["owner"]]], "owner": SHORT[t["owner"]],
         "due_date": week_end(t["week"]).isoformat(), "checklist": checklist(t),
         "depends_on": t["depends"], "quiet_group": True}
        for t in order],
}

# per-person Telegram summaries
summ = []
for o in (L, A, W, Q):
    mine = [t for t in order if t["owner"] == o]
    weeks = collections.OrderedDict()
    for t in sorted(mine, key=lambda x: (x["week"], x["key"])):
        weeks.setdefault(t["week"], []).append(t["title"].split(" | ")[-1])
    lines = [f"{len(mine)} tasks · about {sum(t['hours'] for t in mine)} hours · first due {week_end(min(t['week'] for t in mine)):%d %b}"]
    for w, ts in weeks.items():
        shown = "; ".join(ts[:4]) + (f" (+{len(ts)-4} more)" if len(ts) > 4 else "")
        lines.append(f"Week {w} ({week_start(w):%d %b}): {shown}")
    lines.append("Open your list: WMS → SPC-BMS → ការងារ → filter by your name.")
    summ.append({"title": f"📋 SPC-BMS tasks for {o.replace(' (Lead)', '')} (M0-M2)", "message": "\n".join(lines)})
data["telegram_summaries"] = summ
(HERE / "spc-bms-import.json").write_text(json.dumps(data, ensure_ascii=False, indent=1), encoding="utf-8")

# ---------- CSV for the sheet ----------
with open(HERE / "spc-bms-tasks.csv", "w", newline="", encoding="utf-8-sig") as f:
    w = csv.writer(f)
    w.writerow(["Key", "Milestone", "Activity", "Week", "Due", "Layer", "Title", "Type", "Priority", "Owner", "Hours", "Depends on", "Review", "WMS key"])
    for t in order:
        w.writerow([t["key"], ACTIVITIES[t["activity"]][0], t["activity"], t["week"], week_end(t["week"]).isoformat(),
                    t["tag"], t["title"], t["type"], t["priority"], t["owner"], t["hours"], ", ".join(t["depends"]),
                    "yes" if t["review"] else "", ""])

# ---------- review document ----------
own_h = collections.Counter(); own_n = collections.Counter(); wk = collections.defaultdict(collections.Counter)
layer = collections.Counter()
for t in TASKS:
    own_h[t["owner"]] += t["hours"]; own_n[t["owner"]] += 1; wk[t["week"]][t["owner"]] += t["hours"]; layer[t["tag"]] += 1
md = ["# SPC-BMS tasks for WMS: M0-M6 in full detail (everything before client UAT)", "",
      "**Status:** ready to import, 13 Dec 2026. Internal: do not send to the client.  ",
      f"**Project:** SPC-BMS (`{PROJECT_ID}`).  ",
      "**Files:** `spc-bms-import.json` (what the WMS session loads) · `spc-bms-tasks.csv` (for the Google Sheet). "
      "Edit the `tasks_*.py` files, then run `python -I -X utf8 build.py`; never edit the outputs by hand.", "",
      "## Totals", "",
      f"- **{len(TASKS)} tasks**, {sum(own_h.values())} hours, weeks 1-10 (M0-M6, up to the testing version handed to the client). Layers: " + ", ".join(f"{k} {v}" for k, v in layer.most_common()) + ".",
      f"- **{len(MILESTONES)} milestones** (M0-M8) and **{len(ACTIVITIES)} activities**. M7 (client UAT) and M8 (go-live) have dates and owners; their tasks follow the client's test results.",
      "- Every task starts as Not started, including T-001 (repo, lint) and T-002 (CI).", "",
      "| Person | Tasks | Hours |", "|---|---:|---:|"]
md += [f"| {o} | {own_n[o]} | {own_h[o]} |" for o in (L, A, W, Q)]
md += ["", "Hours per week (a guide; the team has no fixed hours):", "",
       "| Week (starts) | Brusmuny | Panhavorn | Winner | Sovannara |", "|---|---:|---:|---:|---:|"]
md += [f"| {w} ({week_start(w):%d %b}) | " + " | ".join(str(wk[w][o]) for o in (L, A, W, Q)) + " |" for w in sorted(wk)]
md += ["", "## Tasks by milestone and activity", ""]
for mk, m in MILESTONES.items():
    acts = [k for k in act_by_ms[mk] if any(t["activity"] == k for t in TASKS)]
    if not acts: continue
    md.append(f"### {m[0]}  ({week_start(m[2]):%d %b} – {week_end(m[3]):%d %b})\n")
    for ak in acts:
        md.append(f"**{ACTIVITIES[ak][1]}**\n")
        md.append("| Key | Title | Layer | Owner | Wk | h | Depends on |")
        md.append("|---|---|---|---|---:|---:|---|")
        for t in [x for x in order if x["activity"] == ak]:
            md.append(f"| {t['key']} | {t['title'].replace('|', '\\|')} | {t['tag']} | {SHORT[t['owner']]} | {t['week']} | {t['hours']} | {', '.join(t['depends'])} |")
        md.append("")
md += ["Team rule: Winner and Sovannara build screens (Web) only; all API, contract and API-test work is Panhavorn's or Brusmuny's.", "",
       "## Example: full description of E07", "", "```", description(by_key["E07"]), "```", ""]
(HERE / "spc-bms-tasks.md").write_text("\n".join(md), encoding="utf-8")

print(f"OK: {len(TASKS)} tasks, {sum(own_h.values())} h, {len(ACTIVITIES)} activities, {len(MILESTONES)} milestones")
for o in (L, A, W, Q): print(f"  {SHORT[o]:10} {own_n[o]:3} tasks {own_h[o]:4} h")
for w in sorted(wk): print(f"  wk{w}: " + ", ".join(f"{SHORT[o]} {wk[w][o]}" for o in (L, A, W, Q)))
