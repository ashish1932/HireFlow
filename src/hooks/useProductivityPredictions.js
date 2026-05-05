import { useState, useEffect } from 'react';
import { api } from '../services/api';

export const useProductivityPredictions = () => {
  const [predictions, setPredictions] = useState([]);
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    api.get('/analytics/productivity-predictions')
      .then(data => {
        setPredictions(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);
  
  return { predictions, loading };
};
