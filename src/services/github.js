import { GITHUB_API_URL } from "./apiConfig";

async function getJson(path) {
  const response = await fetch(`${GITHUB_API_URL}${path}`);
  if (response.status === 404) throw new Error("User not found");
  if (response.status === 403) throw new Error("GitHub rate limit reached, try again later");
  if (!response.ok) throw new Error(`Request failed (${response.status})`);
  return response.json();
}

export const fetchUser = (name) => getJson(`/users/${encodeURIComponent(name)}`);

export const fetchRepos = (name, page) =>
  getJson(`/users/${encodeURIComponent(name)}/repos?sort=updated&per_page=6&page=${page}`);
