import { combineReducers, configureStore } from "@reduxjs/toolkit";
import auth from "./authSlice";
import forms from "./formsSlice";
import profile from "./profileSlice";
import projects from "./projectsSlice";
import responses from "./responsesSlice";
import { loadState, saveState } from "../utils/storage";

const rootReducer = combineReducers({ auth, profile, projects, forms, responses });

export const createAppStore = (preloadedState) =>
  configureStore({ reducer: rootReducer, preloadedState });

export const store = createAppStore(loadState());
store.subscribe(() => saveState(store.getState()));
