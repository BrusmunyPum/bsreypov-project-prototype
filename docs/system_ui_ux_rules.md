# Essential UI/UX Rules for Your Business Management System

A practical reference of the most important HCI rules to make your system fast, clear, and easy to use.

---

## 1. Visual Hierarchy & Layout
* **Visual Priority = Task Priority:** Make the primary action (e.g., *Save*, *Create Order*) the most noticeable element using size, contrast, and position.
* **Group by Proximity:** Keep labels close to their input fields and group related data into clear sections or cards.
* **Separate Destructive Actions (Similarity):** Style dangerous buttons (*Delete*, *Void*, *Cancel Order*) differently from safe actions (*Save*, *Confirm*) and place space between them to prevent accidental clicks.
* **Never Rely on Colour Alone:** Always pair status colours with text or icons (e.g., green check + *Paid*, red warning + *Overdue*).
* **Readable Contrast:** Maintain at least a **4.5:1** contrast ratio for normal text and **3:1** for large text (WCAG 2.2 AA).
* **Comfortable Target Sizes:** Ensure buttons and clickable icons are large enough and well spaced (at least $44 \times 44$ pt on touch screens).

---

## 2. Forms & Data Entry
* **Recognition Over Recall:** Use dropdowns, autocomplete search, and recent-item lists instead of forcing users to memorize IDs, SKUs, or codes.
* **Chunk Dense Information:** Format numbers cleanly (e.g., `$1,250.00`, `INV-0042`) and break long workflows into clear steps (e.g., *Step 1 of 3*).
* **Enforce Constraints:** Prevent invalid data before submission—block negative stock, reject impossible dates, and disable *Submit* until required fields are filled.
* **Use Business Language:** Replace database or technical jargon (e.g., `NULL`, `sup_id`, `Error 400`) with clear everyday terms (e.g., *Out of Stock*, *Supplier*).

---

## 3. Feedback & Error Handling
* **Confirm Every Action:** Show immediate system status (e.g., *Saving...* $\rightarrow$ *Order #1042 saved*) so users never wonder if their click worked or accidentally submit twice.
* **Prevent Permanent Mistakes:** Always show a confirmation dialog before deleting records, voiding invoices, or finalizing financial transactions.
* **Provide Clear Exits:** Every form, modal, or workflow must have a visible *Cancel*, *Back*, or *Undo* option.
* **Write Actionable Error Messages:** Explain **what went wrong** and **how to fix it** (e.g., *"Quantity exceeds available stock (12 remaining)"* instead of *"An error occurred"*).

---

## 4. Consistency & Efficiency
* **Internal Consistency:** Keep navigation, icons, button labels, and table layouts identical across all modules (Dashboard, Inventory, Sales, Reports).
* **Support Both New & Power Users:** Keep menus clear for beginners while adding quick search, filters, and keyboard shortcuts for daily staff.
* **Keyboard Navigation:** Ensure users can press `Tab` through forms in logical order with a clearly visible focus outline.

---

## 5. Quick Polish Workflow
1. **Prioritize Fixes (Severity 0–4):** Fix **Critical (4)** and **Major (3)** issues that block tasks or cause data loss before spending time on **Cosmetic (1)** tweaks.
2. **Run a 5-Minute User Test:** Give someone 2–3 realistic tasks without guiding them. Watch where they pause or click the wrong thing, and fix those exact friction points.