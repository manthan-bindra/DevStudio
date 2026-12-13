import { fireEvent, screen } from "@testing-library/react";
import { renderApp } from "./renderApp";

test("validates and then adds a project", async () => {
  const store = renderApp("/portfolio", "Asha");
  fireEvent.click(await screen.findByRole("button", { name: "Add project" }));
  fireEvent.click(screen.getByRole("button", { name: "Save project" }));
  expect(screen.getByText("Title must be at least 3 characters")).toBeInTheDocument();

  const type = (label, value) => fireEvent.change(screen.getByLabelText(label), { target: { value } });
  type("Title", "Chat App");
  type("Description", "A simple chat interface in React");
  type("Tech (comma separated)", "React, CSS3");
  fireEvent.click(screen.getByRole("button", { name: "Save project" }));

  expect(store.getState().projects[0]).toMatchObject({ title: "Chat App", tech: ["React", "CSS3"] });
  expect(screen.getByText("Project added")).toBeInTheDocument();
});
