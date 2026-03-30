;
import style from './style.module.scss';
import ItineraryDashboardCard from './itineraryCard'
// Note: `user` comes from the URL, courtesy of our router
const DashboardPage = () => {
    return (
        <div class={style.dashboardPage}>
            <h1>Your previous itineraries</h1>
            <ItineraryDashboardCard />
            <ItineraryDashboardCard />
            <ItineraryDashboardCard />
            <ItineraryDashboardCard />
            <ItineraryDashboardCard />
            <ItineraryDashboardCard />

        </div>
    );
}

export default DashboardPage;
