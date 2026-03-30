;
import style from './style.module.scss';
// Note: `user` comes from the URL, courtesy of our router
const ItineraryDashboardCard = () => {
    return (
        <div class={style.itineraryCard}>
            <div class={style.itineraryImage}>
                <img src="../../../../../assets/images/custom.jpg" alt="" />
            </div>
            <div class={style.itineraryInfo}>
                <h3>KIVU BELT TOUR EXPLORATION</h3>
                <p>Selecting accurate categories helps guests know what to expect when it comes to the privacy, style, and level of service they’ll receive during their stay at your place.</p>
            </div>
            <div class={style.itineraryDetails}>
                <div class={style.itineraryPrice}>
                    <h2>60,000 Rwf</h2>
                </div>
                <div class={style.viewDetails}>
                    <button>View Details</button>
                </div>
            </div>
        </div>
    );
}

export default ItineraryDashboardCard;
