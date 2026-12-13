import { describe, expect, it } from "@jest/globals";
import { customFormSchema, filterProjects, paginate, profileSchema, projectSchema } from "../utils/validation";
const list = [
    { id: "1", title: "Beta", description: "weather app", tech: ["React"], year: 2024 },
    { id: "2", title: "Alpha", description: "todo", tech: ["CSS"], year: 2026 },
];
describe("profileSchema", () => {
    const profile = { name: "Vanshika", role: "Developer", email: "v@x.com", summary: "React developer", skills: "React", template: "modern" };
    it("accepts a supported resume template", () => {
        expect(profileSchema.safeParse(profile).success).toBe(true);
    });
    it("rejects an unknown resume template", () => {
        expect(profileSchema.safeParse({ ...profile, template: "unknown" }).success).toBe(false);
    });
});
describe("filterProjects", () => {
    it("searches by tech", () => expect(filterProjects(list, "react", "newest").map((p) => p.id)).toEqual(["1"]));
    it("sorts by title", () => expect(filterProjects(list, "", "title").map((p) => p.title)).toEqual(["Alpha", "Beta"]));
    it("sorts newest first", () => expect(filterProjects(list, "", "newest")[0]?.year).toBe(2026));
});
describe("paginate", () => {
    it("clamps the page and counts pages", () => {
        const r = paginate([1, 2, 3, 4, 5], 9, 2);
        expect(r).toEqual({ items: [5], totalPages: 3, current: 3 });
    });
});
describe("customFormSchema", () => {
    const form = {
        id: "form-1",
        title: "Feedback",
        description: "Share your feedback",
        fields: [{ id: "field-1", label: "Your email", type: "email", required: true, placeholder: "", options: [] }],
        createdAt: "2026-01-01T00:00:00.000Z",
        updatedAt: "2026-01-01T00:00:00.000Z",
    };
    it("accepts a form with at least one labelled question", () => {
        expect(customFormSchema.safeParse(form).success).toBe(true);
    });
    it("rejects a form without questions", () => {
        expect(customFormSchema.safeParse({ ...form, fields: [] }).success).toBe(false);
    });
    it("requires dropdown questions to have an option", () => {
        const fields = [{ ...form.fields[0], type: "select", options: [] }];
        expect(customFormSchema.safeParse({ ...form, fields }).success).toBe(false);
    });
});

describe("plain JavaScript validation rules", () => {
    const valid = { name: "Vanshika", role: "Developer", email: "v@x.com", summary: "", skills: "React", template: "classic" };
    it.each([
        ["name", "V"], ["role", "D"], ["email", "invalid"], ["summary", "a".repeat(401)],
    ])("rejects invalid resume %s", (key, value) => {
        const parsed = profileSchema.safeParse({ ...valid, [key]: value });
        expect(parsed.success).toBe(false);
        expect(parsed.error.issues.some(issue => issue.path[0] === key)).toBe(true);
    });
    it("trims saved resume details", () => {
        expect(profileSchema.safeParse({ ...valid, name: " Vanshika " }).data.name).toBe("Vanshika");
    });
});

describe("project input rules", () => {
    const valid = { title: "My project", description: "A useful React project", tech: "React", year: "2026" };
    it("accepts a valid project and converts its year", () => {
        expect(projectSchema.safeParse(valid).data.year).toBe(2026);
    });
    it.each([["title", "ab"], ["description", "short"], ["tech", ""], ["year", "1999"], ["year", "2101"], ["year", "2026.5"]])("rejects invalid project %s = %s", (key, value) => {
        expect(projectSchema.safeParse({ ...valid, [key]: value }).success).toBe(false);
    });
});
describe("custom form definition rules", () => {
    const form = { id: "f", title: "Feedback", description: "", fields: [{ id: "q", label: "Name", type: "text", required: true, placeholder: "", options: [] }], createdAt: "", updatedAt: "" };
    it("requires a two-character form title", () => expect(customFormSchema.safeParse({ ...form, title: "a" }).success).toBe(false));
    it("limits the description to 300 characters", () => expect(customFormSchema.safeParse({ ...form, description: "x".repeat(301) }).success).toBe(false));
    it("requires a question label", () => expect(customFormSchema.safeParse({ ...form, fields: [{ ...form.fields[0], label: " " }] }).success).toBe(false));
    it("rejects unsupported answer types", () => expect(customFormSchema.safeParse({ ...form, fields: [{ ...form.fields[0], type: "unknown" }] }).success).toBe(false));
    it("rejects whitespace-only dropdown options", () => expect(customFormSchema.safeParse({ ...form, fields: [{ ...form.fields[0], type: "select", options: [" "] }] }).success).toBe(false));
    it("accepts a dropdown with a real option", () => expect(customFormSchema.safeParse({ ...form, fields: [{ ...form.fields[0], type: "select", options: ["Small"] }] }).success).toBe(true));
});
