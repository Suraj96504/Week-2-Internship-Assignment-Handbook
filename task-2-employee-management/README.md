# Task 2: Employee Management System

A standalone employee CRUD application with a Node.js REST API and SQLite database.

## Assignment requirements

Build an employee management application with a frontend, REST API and database. It should add, display, edit and delete employee records containing name, department, role, salary and join date. The list should support search and sorting; editing should pre-fill the form; deletion should ask for confirmation. Validate inputs and show loading and error states.

The assignment asks for frontend and backend source code on GitHub, a database schema or migration, a Postman collection, screenshots or a recording of the CRUD operations, and setup instructions.

## Run

Install Node.js 24 or newer. In VS Code, open a terminal in this folder and run:

```powershell
npm start
```

Open http://localhost:3000 in your browser. Keep the terminal open while using the application; press Ctrl+C to stop it. The database is created automatically at `data/company.db`; its schema is in `schema.sql`. No package installation is needed. Set `PORT` to change the port.

Add, edit, delete, search and sort employees in the browser. The delete button asks for confirmation. The form and server validate all fields.

## API

- `GET /api/employees` lists records.
- `POST /api/employees` creates a record.
- `PUT /api/employees/:id` updates a record.
- `DELETE /api/employees/:id` deletes a record.

Send JSON with `name`, `department`, `role`, `salary`, and `join_date` (YYYY-MM-DD). Import `postman_collection.json` into Postman to try the endpoints. Start the server first. The update and delete examples use employee ID 1; change the ID in their URLs to match a record in your database.

This task is intentionally standalone and has no login or access control. Do not expose it to the public with real employee data.

## CRUD screenshots

The `screenshots` folder shows the application using a separate sample database:

- `01-create-form.png` ? employee details before saving.
- `02-created-and-list.png` ? saved employee in the list.
- `03-edit-form.png` ? existing details loaded for editing.
- `04-updated.png` ? employee after an update.
- `05-deleted.png` ? list after deletion.

## GitHub submission

Upload the contents of this folder to a GitHub repository. Include `public`, `server.js`, `schema.sql`, `package.json`, `postman_collection.json`, `screenshots` and this README. The `.gitignore` excludes the generated database and `node_modules`.
