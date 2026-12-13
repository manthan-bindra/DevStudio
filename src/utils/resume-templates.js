export const resumeTemplates = [
  { id: "classic", name: "Classic", description: "Traditional and centred" },
  { id: "modern", name: "Modern", description: "Coloured header" },
  { id: "minimal", name: "Minimal", description: "Clean side line" },
  { id: "elegant", name: "Elegant", description: "Serif with fine rules" },
  { id: "sidebar", name: "Sidebar", description: "Two-column layout" },
  { id: "bold", name: "Bold", description: "Dark, strong heading" },
];

export const isResumeTemplate = (value) => resumeTemplates.some((t) => t.id === value);
