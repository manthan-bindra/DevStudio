import { fireEvent, screen } from "@testing-library/react";
import { renderApp } from "./renderApp";

// A small delay, like a real network, so the loading state can be seen.
const reply = (body, status = 200) =>
  new Promise((resolve) => setTimeout(resolve, 100, { ok: status < 400, status, json: () => Promise.resolve(body) }));

// The API is mocked, so tests are fast and do not need the internet.
beforeEach(() => {
  global.fetch = jest.fn();
});

test("shows loading, then the profile and repositories", async () => {
  fetch.mockImplementation((url) =>
    url.includes("/repos")
      ? reply([{ id: 1, name: "hello-world", html_url: "https://github.com/octocat/hello-world", stargazers_count: 5 }])
      : reply({ login: "octocat", name: "The Octocat", public_repos: 1, followers: 2 }),
  );
  renderApp("/github", "Asha");
  expect(await screen.findByText("Loading profile…")).toBeInTheDocument();
  expect(await screen.findByText("The Octocat", {}, { timeout: 2000 })).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "hello-world" })).toBeInTheDocument();
});

test("shows an error and retries", async () => {
  fetch.mockImplementation(() => reply({}, 404));
  renderApp("/github", "Asha");
  expect(await screen.findByText("User not found", {}, { timeout: 2000 })).toBeInTheDocument();
  const calls = fetch.mock.calls.length;
  fireEvent.click(screen.getByRole("button", { name: "Retry" }));
  expect(fetch.mock.calls.length).toBeGreaterThan(calls);
  expect(await screen.findByText("User not found")).toBeInTheDocument();
});
