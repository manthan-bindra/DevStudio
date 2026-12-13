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
