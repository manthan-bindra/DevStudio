import { createSlice, nanoid } from "@reduxjs/toolkit";

export const newQuestion = () => ({
  id: nanoid(),
  label: "Untitled question",
  type: "text",
  required: false,
  placeholder: "",
  options: [],
});

const formsSlice = createSlice({
  name: "forms",
  initialState: [],
  reducers: {
    createForm: {
      reducer: (state, action) => {
        state.unshift(action.payload);
      },
      // Used for starter forms and for duplicating a form: every copy gets new ids.
      prepare: ({ title, description, fields }) => ({
        payload: {
          id: nanoid(),
          title,
          description,
          fields: fields.map((field) => ({ ...field, id: nanoid() })),
        },
      }),
    },
    updateForm: (state, action) => {
      const { id, changes } = action.payload;
      return state.map((form) => (form.id === id ? { ...form, ...changes } : form));
    },
    removeForm: (state, action) => state.filter((form) => form.id !== action.payload),
  },
});

export const { createForm, updateForm, removeForm } = formsSlice.actions;
export default formsSlice.reducer;

// Form answers share this file because they belong to the forms feature.
const responsesSlice = createSlice({
  name: "responses",
  initialState: [],
  reducers: {
    addResponse: {
      reducer: (state, action) => {
        state.unshift(action.payload);
      },
      prepare: (formId, answers) => ({
        payload: {
          id: nanoid(),
          formId,
          answers,
          date: new Date().toISOString(),
        },
      }),
    },
    removeResponse: (state, action) => state.filter((response) => response.id !== action.payload),
  },
  // Removing a form also removes all its saved answers.
  extraReducers: (builder) => {
    builder.addCase(removeForm, (state, action) =>
      state.filter((response) => response.formId !== action.payload),
    );
  },
});

export const { addResponse, removeResponse } = responsesSlice.actions;
export const responsesReducer = responsesSlice.reducer;
