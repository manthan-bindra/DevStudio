import { fireEvent, screen } from "@testing-library/react";
import { renderApp } from "./renderApp";

test("shows the login page first", () => {
  renderApp("/");
  expect(screen.getByRole("button", { name: "Sign in" })).toBeInTheDocument();
});

test("protects inner pages", () => {
  renderApp("/dashboard");
  expect(screen.getByLabelText("Your name")).toBeInTheDocument();
});

test("rejects a name that is too short", () => {
  renderApp("/login");
  fireEvent.click(screen.getByRole("button", { name: "Sign in" }));
  expect(screen.getByRole("alert")).toHaveTextContent("at least 2 characters");
});

test("signs in and returns to the requested page", async () => {
  const store = renderApp("/dashboard");
  fireEvent.change(screen.getByLabelText("Your name"), { target: { value: "Asha" } });
  fireEvent.click(screen.getByRole("button", { name: "Sign in" }));
  expect(await screen.findByRole("heading", { name: "Dashboard" })).toBeInTheDocument();
  expect(store.getState().auth.user).toBe("Asha");
});

test("shows a 404 page for an unknown address", () => {
  renderApp("/nothing-here");
  expect(screen.getByRole("heading", { name: /404/ })).toBeInTheDocument();
});
