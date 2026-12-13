import { useCallback, useEffect, useState } from "react";
import { fetchRepos, fetchUser } from "../services/github";

/** Custom hook: loads a GitHub profile and one page of repositories. */
export function useGithub(username, page) {
  const [result, setResult] = useState({ status: "idle", user: null, repos: [], error: "" });
  const [attempt, setAttempt] = useState(0);
  const retry = useCallback(() => setAttempt((n) => n + 1), []);

  useEffect(() => {
    if (!username) {
      setResult({ status: "idle", user: null, repos: [], error: "" });
      return;
    }
    // If the input changes before the reply arrives, ignore the old reply.
    let ignore = false;
    const load = async () => {
      setResult({ status: "loading", user: null, repos: [], error: "" });
      try {
        const [user, repos] = await Promise.all([fetchUser(username), fetchRepos(username, page)]);
        if (!ignore) setResult({ status: "success", user, repos, error: "" });
      } catch (error) {
        if (!ignore) setResult({ status: "error", user: null, repos: [], error: error.message });
      }
    };
    load();
    return () => {
      ignore = true;
    };
  }, [username, page, attempt]);

  return { ...result, retry };
}
