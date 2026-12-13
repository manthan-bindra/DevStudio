import { createElement as h } from "react";
import { render } from "@testing-library/react";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router-dom";
import App from "../App";
import { ToastProvider } from "../context/ToastContext";
import { createAppStore } from "../store";

/** Renders the whole app at a URL, optionally already signed in. */
export function renderApp(path = "/", user = null) {
  const store = createAppStore({ auth: { user } });
  render(h(Provider, { store }, h(MemoryRouter, { initialEntries: [path] }, h(ToastProvider, null, h(App)))));
  return store;
}
