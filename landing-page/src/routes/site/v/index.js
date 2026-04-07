import { route } from 'preact-router';
import { useEffect } from 'preact/hooks';

function ViewSite({ id }) {
  // Redirect to the itinerary detail page which has full details + booking
  useEffect(() => {
    route(`/itinerary/v/${id}`, true);
  }, [id]);

  return null;
}

export default ViewSite;
