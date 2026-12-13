import { createSlice, nanoid } from "@reduxjs/toolkit";

const initialProjects = [
  { id: "p1", title: "Weather Now", description: "Live weather app using a public REST API with search and debounce.", tech: ["React", "Fetch API"], year: 2025 },
  { id: "p2", title: "Task Board", description: "To-do app with local storage and filters.", tech: ["JavaScript", "LocalStorage"], year: 2024 },
  { id: "p3", title: "Shop Cart", description: "Shopping cart with global state and checkout form validation.", tech: ["React", "Redux Toolkit"], year: 2026 },
  { id: "p4", title: "Landing Page", description: "Static responsive landing page built mobile-first with Grid and Flexbox.", tech: ["HTML5", "CSS3"], year: 2023 },
];

const projectsSlice = createSlice({
  name: "projects",
  initialState: initialProjects,
  reducers: {
    addProject: (state, action) => {
      state.unshift({ ...action.payload, id: nanoid() });
    },
    updateProject: (state, action) => state.map((p) => (p.id === action.payload.id ? { ...p, ...action.payload } : p)),
    toggleFavourite: (state, action) => {
      const project = state.find((p) => p.id === action.payload);
      project.favourite = !project.favourite;
    },
    removeProject: (state, action) => state.filter((p) => p.id !== action.payload),
  },
});

export const { addProject, updateProject, toggleFavourite, removeProject } = projectsSlice.actions;
export default projectsSlice.reducer;
