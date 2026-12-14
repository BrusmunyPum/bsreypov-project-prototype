# How to load SPC-BMS into WMS

For a Claude session that has the `wms` tools (get_project_setup, create_activity, create_milestone, create_task, post_project_telegram) and the Google Sheets connector.

**Input:** `spc-bms-import.json` in this folder (built by `build.py`; do not edit by hand).
**Project:** `8e4f12ff-6f01-4070-bfee-4e2d769903e0` (SPC-BMS, new and empty).
**Users:** Brusmuny 6 · Panhavorn 5 · Winner 8 · Sovannara 9.

## 0. Check before writing anything

1. `get_project_setup` for the project. Stop and report if:
   - the project already has tasks or activities (it must be empty);
   - any of the 4 user ids is not a member;
   - a tag is missing: API, Web, Test, DevOps, Contract, Decision, Prototype, Client.
2. Map task types: Feature, Improvement, Bug, Task → the names WMS shows. If a type is missing, leave `type` out (WMS uses its default) and keep going.
3. Priorities used: Highest, High, Normal, Low.

## 1. Activities (66)

`create_activity` for each entry in `activities`, in file order: title, description, start_date, end_date, responsible_ids. Keep a map `activity key → id`.

## 2. Milestones (9)

`create_milestone` for each entry in `milestones`: title, description, dates, responsible_ids, and `activity_ids` = the ids of its `activities` keys.

## 3. Tasks (259)

In file order (dependencies always come first). For each task:

- Replace every `{{KEY}}` in `description` with the WMS code already created for that key (e.g. `{{E01}}` → `SPC-BMS-012`).
- `create_task` with: project_id, title, description, type, priority, tags, assignee_ids, due_date, activity_id (from the map), checklist, `quiet_group: true`.
- Keep a map `task key → WMS code`. If one create fails, stop and report; do not skip it, because later tasks depend on it.

`quiet_group: true` means each developer still gets their own WMS bell and Telegram message, but the team's Telegram topic is not posted to 259 times.

## 4. Telegram summaries (4)

`post_project_telegram` once per entry in `telegram_summaries` (title, message). Nothing else goes to the topic.

## 5. Google Sheet

Sheet `13Ikd8Brke3uFoK3T4J4VdLFsYhmt7u2qsZszX0dHBtw`, tab **Task breakdown**. The 259 rows are already there (rows 5-263, all **Not started**, written 13 Dec 2026). Only two columns change:

- **P (WMS key):** for each row, find the task by its key in column A and write the created WMS code (prefix with `'`).
- **N (Depends on):** replace the task keys with their WMS codes, comma separated (prefix with `'`).

Do not change any other column. Read P5:P263 back and check 259 filled, unique codes.

## 6. Report

Show: activities and milestones created, tasks per person, any type that fell back to the default, the 4 summaries posted, and the sheet check. Then remind the user to sign out of WMS and run `claude mcp remove wms`.
