import { isResumeTemplate } from "./resume-templates";
const result = (data, issues) => issues.length ? { success: false, error: { issues } } : { success: true, data };
const record = (input) => input !== null && typeof input === "object" ? input : {};
const text = (input) => typeof input === "string" ? input : "";
export const profileSchema = {
    safeParse(input) {
        const p = record(input);
        const data = { name: text(p['name']).trim(), role: text(p['role']).trim(), email: text(p['email']).trim(), summary: text(p['summary']).trim(), skills: text(p['skills']), template: isResumeTemplate(p['template']) ? p['template'] : "classic" };
        const issues = [];
        if (data.name.length < 2)
            issues.push({ path: ['name'], message: "Name is required" });
        if (data.role.length < 2)
            issues.push({ path: ['role'], message: "Role is required" });
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email))
            issues.push({ path: ['email'], message: "Enter a valid email" });
        if (data.summary.length > 400)
            issues.push({ path: ['summary'], message: "Keep it under 400 characters" });
        if (!isResumeTemplate(p['template']))
            issues.push({ path: ['template'], message: "Choose a supported template" });
        return result(data, issues);
    },
};
export const projectSchema = {
    safeParse(input) {
        const p = record(input);
        const data = { title: text(p['title']).trim(), description: text(p['description']).trim(), tech: text(p['tech']).trim(), year: Number(p['year']) };
        const issues = [];
        if (data.title.length < 3)
            issues.push({ path: ['title'], message: "Title must be at least 3 characters" });
        if (data.description.length < 10)
            issues.push({ path: ['description'], message: "Description must be at least 10 characters" });
        if (!data.tech)
            issues.push({ path: ['tech'], message: "Add at least one technology" });
        if (!Number.isInteger(data.year) || data.year < 2000 || data.year > 2100)
            issues.push({ path: ['year'], message: "Enter a whole year between 2000 and 2100" });
        return result(data, issues);
    },
};
export const fieldTypes = ["text", "email", "number", "textarea", "select", "checkbox"];
export const customFormSchema = {
    safeParse(input) {
        const p = record(input);
        const issues = [];
        const fields = [];
        if (!Array.isArray(p['fields']) || !p['fields'].length)
            issues.push({ path: ['fields'], message: "Add at least one question" });
        if (Array.isArray(p['fields']))
            p['fields'].forEach((value, index) => {
                const f = record(value);
                const validType = fieldTypes.some(type => type === f['type']);
                const options = Array.isArray(f['options']) ? f['options'].filter((option) => typeof option === 'string') : [];
                const field = { id: text(f['id']), label: text(f['label']).trim(), type: validType ? f['type'] : 'text', required: f['required'] === true, placeholder: text(f['placeholder']), options };
                if (!field.label)
                    issues.push({ path: ['fields', index, 'label'], message: "Every question needs a label" });
                if (!validType)
                    issues.push({ path: ['fields', index, 'type'], message: "Choose a supported answer type" });
                if (field.type === 'select' && !options.some(option => option.trim()))
                    issues.push({ path: ['fields', index, 'options'], message: `Add at least one option for question ${index + 1}` });
                fields.push(field);
            });
        const data = { id: text(p['id']), title: text(p['title']).trim(), description: text(p['description']).trim(), fields, createdAt: text(p['createdAt']), updatedAt: text(p['updatedAt']) };
        if (data.title.length < 2)
            issues.push({ path: ['title'], message: "Give the form a title" });
        if (data.description.length > 300)
            issues.push({ path: ['description'], message: "Keep the description under 300 characters" });
        return result(data, issues);
    },
};
/** Pure list logic, independent of React and external validation libraries. */
export const filterProjects = (projects, query, sort) => {
    const q = query.trim().toLowerCase();
    const found = projects.filter(({ title, description, tech }) => !q || [title, description, ...tech].some(t => t.toLowerCase().includes(q)));
    return [...found].sort((a, b) => sort === "title" ? a.title.localeCompare(b.title) : sort === "newest" ? b.year - a.year : a.year - b.year);
};
export const paginate = (items, page, perPage) => {
    const totalPages = Math.max(1, Math.ceil(items.length / perPage));
    const current = Math.min(Math.max(1, page), totalPages);
    return { items: items.slice((current - 1) * perPage, current * perPage), totalPages, current };
};

/** Checks what a person typed into a custom form. Returns { fieldId: message }. */
export const validateAnswers = (fields, answers) => {
    const errors = {};
    fields.forEach(({ id, type, required }) => {
        const value = answers[id];
        const empty = type === "checkbox" ? !value : !String(value ?? "").trim();
        if (required && empty)
            errors[id] = "This question is required";
        else if (!empty && type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value))
            errors[id] = "Enter a valid email";
    });
    return errors;
};
