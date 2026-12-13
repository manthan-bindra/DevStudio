import { createSlice, nanoid } from "@reduxjs/toolkit";
import { removeForm } from "./formsSlice";

const responsesSlice = createSlice({
  name: "responses",
  initialState: [],
  reducers: {
    addResponse: {
      reducer: (state, action) => {
        state.unshift(action.payload);
      },
      prepare: (formId, answers) => ({
        payload: { id: nanoid(), formId, answers, date: new Date().toISOString() },
      }),
    },
    removeResponse: (state, action) => state.filter((r) => r.id !== action.payload),
  },
  // Deleting a form also deletes its responses.
  extraReducers: (builder) => {
    builder.addCase(removeForm, (state, action) => state.filter((r) => r.formId !== action.payload));
  },
});

export const { addResponse, removeResponse } = responsesSlice.actions;
export default responsesSlice.reducer;
