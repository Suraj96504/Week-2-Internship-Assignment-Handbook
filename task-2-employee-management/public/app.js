const $ = selector => document.querySelector(selector);
async function api(url, options = {}) { const response = await fetch(url, { headers: { 'Content-Type': 'application/json' }, ...options }); const data = await response.json(); if (!response.ok)
    throw new Error(data.error || 'Request failed.'); return data; }
let employees = [];
let sortKey = 'name';
let ascending = true;
function showMessage(element, message, error = false) { element.textContent = message; element.classList.toggle('error', error); }
async function loadEmployees() { showMessage($('#employee-message'), 'Loading employees?'); try {
    employees = await api('/api/employees');
    render();
    showMessage($('#employee-message'), '');
}
catch (e) {
    showMessage($('#employee-message'), e.message, true);
} }
function render() { const query = $('#search').value.toLowerCase(); const list = employees.filter(e => [e.name, e.department, e.role].some(value => value.toLowerCase().includes(query))).sort((a, b) => { const x = a[sortKey], y = b[sortKey]; return (typeof x === 'number' ? x - y : String(x).localeCompare(String(y))) * (ascending ? 1 : -1); }); const rows = $('#employee-rows'); rows.replaceChildren(); for (const employee of list) {
    const row = document.createElement('tr');
    for (const key of ['name', 'department', 'role', 'salary', 'join_date']) {
        const cell = document.createElement('td');
        cell.textContent = key === 'salary' ? Number(employee[key]).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : employee[key];
        row.append(cell);
    }
    const actions = document.createElement('td');
    for (const action of ['Edit', 'Delete']) {
        const button = document.createElement('button');
        button.className = 'small-button';
        button.textContent = action;
        button.addEventListener('click', () => action === 'Edit' ? edit(employee) : remove(employee));
        actions.append(button);
    }
    row.append(actions);
    rows.append(row);
} $('#empty').classList.toggle('hidden', list.length > 0); }
$('#search').addEventListener('input', render);
document.querySelectorAll('[data-sort]').forEach(button => button.addEventListener('click', () => { const key = button.dataset.sort; ascending = key === sortKey ? !ascending : true; sortKey = key; render(); }));
const form = $('#employee-form');
function edit(employee) { for (const key of ['name', 'department', 'role', 'salary', 'join_date'])
    form.elements[key].value = employee[key]; form.dataset.id = employee.id; $('#form-title').textContent = 'Edit employee'; $('#cancel-edit').classList.remove('hidden'); form.scrollIntoView({ behavior: 'smooth' }); }
function resetForm() { form.reset(); delete form.dataset.id; $('#form-title').textContent = 'Add an employee'; $('#cancel-edit').classList.add('hidden'); }
$('#cancel-edit').addEventListener('click', resetForm);
form.addEventListener('submit', async (event) => { event.preventDefault(); const id = form.dataset.id; try {
    await api('/api/employees' + (id ? '/' + id : ''), { method: id ? 'PUT' : 'POST', body: JSON.stringify(Object.fromEntries(new FormData(form))) });
    resetForm();
    await loadEmployees();
    showMessage($('#employee-message'), id ? 'Employee updated.' : 'Employee added.');
}
catch (e) {
    showMessage($('#employee-message'), e.message, true);
} });
async function remove(employee) { if (!confirm(`Delete ${employee.name}? This cannot be undone.`))
    return; try {
    await api('/api/employees/' + employee.id, { method: 'DELETE' });
    if (form.dataset.id === String(employee.id))
        resetForm();
    await loadEmployees();
    showMessage($('#employee-message'), 'Employee deleted.');
}
catch (e) {
    showMessage($('#employee-message'), e.message, true);
} }
loadEmployees();
