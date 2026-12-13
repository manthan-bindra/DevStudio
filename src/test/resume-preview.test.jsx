import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "@jest/globals";
import ResumePreview from "../components/ResumePreview";
import { resumeTemplates } from "../utils/resume-templates";
const profile = {
    name: "Vanshika Sharma",
    role: "Front-End Developer",
    email: "vanshika@example.com",
    summary: "Student developer who builds responsive React apps.",
    skills: ["React", "JavaScript"],
    template: "classic",
};
describe("ResumePreview", () => {
    it.each(resumeTemplates)("renders the $name template", ({ id }) => {
        render(<ResumePreview profile={{ ...profile, template: id }}/>);
        expect(screen.getByRole("article")).toHaveAttribute("data-template", id);
        expect(screen.getByRole("heading", { name: profile.name })).toBeInTheDocument();
    });
});
