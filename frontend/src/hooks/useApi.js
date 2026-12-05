import { useState, useCallback } from "react";

/**
 * Generic hook for async API calls with loading / error state.
 * Usage:
 *   const { execute, loading, error, data } = useApi(clearanceService.getStudentDashboard);
 *   useEffect(() => { execute(); }, []);
 */
const useApi = (apiFn) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const execute = useCallback(async (...args) => {
    setLoading(true);
    setError(null);
    try {
      const result = await apiFn(...args);
      setData(result);
      return result;
    } catch (err) {
      const message = err.response?.data?.message || err.message || "An error occurred.";
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [apiFn]);

  return { data, loading, error, execute, setData };
};

export default useApi;
