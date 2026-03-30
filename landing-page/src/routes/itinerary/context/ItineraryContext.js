import { createContext } from 'preact';
import { useState } from 'preact/hooks';
import { itineraryAPI } from '../../../api';

const ItineraryContext = createContext();

function ItineraryProvider({ children }) {
  const [itineraries, setItineraries] = useState([]);
  const [itinerary, setItinerary] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [total, setTotal] = useState(0);

  async function getAllItineraries(params = {}) {
    setIsLoading(true);
    try {
      const res = await itineraryAPI.getPublic(params);
      const data = res.data?.data || [];
      setItineraries(data);
      setTotal(res.data?.total || data.length);
    } catch (e) {
      console.error('Failed to fetch itineraries:', e);
      setItineraries([]);
    } finally {
      setIsLoading(false);
    }
  }

  async function getItinerary(id) {
    setIsLoading(true);
    try {
      const res = await itineraryAPI.getPublicOne(id);
      setItinerary(res.data?.data || null);
    } catch (e) {
      console.error('Failed to fetch itinerary:', e);
      setItinerary(null);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <ItineraryContext.Provider value={{
      itineraries,
      itinerary,
      isLoading,
      total,
      getAllItineraries,
      getItinerary,
      setItineraries,
    }}>
      {children}
    </ItineraryContext.Provider>
  );
}

export { ItineraryContext, ItineraryProvider };
