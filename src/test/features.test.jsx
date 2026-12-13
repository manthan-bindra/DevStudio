import { fireEvent, screen } from "@testing-library/react";
import { renderApp } from "./renderApp";

const click = (name, role = "button") => fireEvent.click(screen.getByRole(role, { name }));
const type = (label, value) => fireEvent.change(screen.getByLabelText(label), { target: { value } });

test("changes the resume template", async () => {
  renderApp("/resume", "Asha");
  fireEvent.click(await screen.findByLabelText("Sidebar", { exact: false }));
  expect(screen.getByRole("article")).toHaveAttribute("data-template", "sidebar");
});

test("marks a favourite and edits a project", async () => {
  const store = renderApp("/portfolio", "Asha");
  fireEvent.click(await screen.findByRole("button", { name: "Favourite Shop Cart" }));
  click("Favourites", "tab");
  expect(screen.getByText("1 of 4 projects")).toBeInTheDocument();

  fireEvent.click(screen.getByRole("link", { name: "Shop Cart" }));
  fireEvent.click(await screen.findByRole("button", { name: "Edit project" }));
  type("Title", "Shop Cart Pro");
  click("Save project");
  expect(store.getState().projects.find((p) => p.id === "p3").title).toBe("Shop Cart Pro");
});

test("imports a GitHub repository into the portfolio", async () => {
  const repo = { id: 1, name: "hello-world", html_url: "https://github.com/a/hello-world", updated_at: "2026-01-05T00:00:00Z" };
  global.fetch = jest.fn((url) =>
    Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(url.includes("/repos") ? [repo] : { login: "a" }) }),
  );
  const store = renderApp("/portfolio", "Asha");
  fireEvent.click(await screen.findByRole("button", { name: "Import from GitHub" }));
  type("GitHub username to import from", "a");
  fireEvent.click(await screen.findByRole("button", { name: "Import" }, { timeout: 2000 }));
  expect(store.getState().projects[0]).toMatchObject({ title: "hello-world", year: 2026 });
  expect(screen.getByRole("button", { name: "Added" })).toBeDisabled();
});

test("creates a starter form, validates it and saves a response", async () => {
  const store = renderApp("/forms", "Asha");
  fireEvent.change(await screen.findByLabelText("Start from"), { target: { value: "contact" } });
  click("New form");
  click("Fill form", "tab");
  click("Submit");
  expect(screen.getAllByText("This question is required")).toHaveLength(3);

  type("Name *", "Ravi");
  type("Email *", "wrong");
  type("Message *", "Hello");
  click("Submit");
  expect(screen.getByText("Enter a valid email")).toBeInTheDocument();

  type("Email *", "ravi@example.com");
  click("Submit");
  expect(store.getState().responses).toHaveLength(1);
  click("Responses (1)", "tab");
  expect(screen.getByText("ravi@example.com")).toBeInTheDocument();
});
