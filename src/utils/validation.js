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
// These are the answer types the form editor and validator both support.
export const fieldTypes = ["text", "email", "number", "textarea", "select", "checkbox"];
export const customFormSchema = {
    safeParse(input) {
        const p = record(input);
        const issues = [];
        const fields = [];
        if (!Array.isArray(p.fields) || p.fields.length === 0) {
            issues.push({ path: ["fields"], message: "Add at least one question" });
        }

        if (Array.isArray(p.fields)) {
            p.fields.forEach((value, index) => {
                const question = record(value);
                const validType = fieldTypes.includes(question.type);
                const options = Array.isArray(question.options)
                    ? question.options.filter((option) => typeof option === "string")
                    : [];
                const field = {
                    id: text(question.id),
                    label: text(question.label).trim(),
                    type: validType ? question.type : "text",
                    required: question.required === true,
                    placeholder: text(question.placeholder),
                    options,
                };

                if (!field.label) {
                    issues.push({
                        path: ["fields", index, "label"],
                        message: "Every question needs a label",
                    });
                }

                if (!validType) {
                    issues.push({
                        path: ["fields", index, "type"],
                        message: "Choose a supported answer type",
                    });
                }

                const hasDropdownOption = options.some((option) => option.trim());
                if (field.type === "select" && !hasDropdownOption) {
                    issues.push({
                        path: ["fields", index, "options"],
                        message: `Add at least one option for question ${index + 1}`,
                    });
                }

                fields.push(field);
            });
        }

        const data = {
            id: text(p.id),
            title: text(p.title).trim(),
            description: text(p.description).trim(),
            fields,
            createdAt: text(p.createdAt),
            updatedAt: text(p.updatedAt),
        };

        if (data.title.length < 2) {
            issues.push({ path: ["title"], message: "Give the form a title" });
        }

        if (data.description.length > 300) {
            issues.push({
                path: ["description"],
                message: "Keep the description under 300 characters",
            });
        }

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
    fields.forEach((field) => {
        const answer = answers[field.id];
        const isEmpty = field.type === "checkbox"
            ? !answer
            : !String(answer ?? "").trim();

        if (field.required && isEmpty) {
            errors[field.id] = "This question is required";
        } else if (
            !isEmpty &&
            field.type === "email" &&
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(answer)
        ) {
            errors[field.id] = "Enter a valid email";
        }
    });
    return errors;
};
