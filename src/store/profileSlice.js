import { createSlice } from "@reduxjs/toolkit";

const profileSlice = createSlice({
  name: "profile",
  initialState: {
    name: "Vanshika Sharma",
    role: "Front-End Developer",
    email: "vanshika@example.com",
    summary: "Student developer who builds clean, responsive React apps.",
    skills: ["HTML5", "CSS3", "JavaScript", "React"],
    template: "classic",
  },
  reducers: {
    setProfile: (_state, action) => action.payload,
  },
});

export const { setProfile } = profileSlice.actions;
export default profileSlice.reducer;
