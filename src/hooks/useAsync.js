import { useEffect, useState } from 'react';
import { errorMessage } from '../services/api';

/** Runs an async loader whenever deps change; returns { data, loading, error }. */
export default function useAsync(loader, deps = []) {
  const [state, setState] = useState({ data: null, loading: true, error: null, status: null });
  useEffect(() => {
    let live = true;
    setState((s) => ({ ...s, loading: true, error: null }));
    loader()
      .then((data) => live && setState({ data, loading: false, error: null, status: 200 }))
      .catch((e) => live && setState({ data: null, loading: false, error: errorMessage(e), status: e.response?.status }));
    return () => { live = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  return state;
}
