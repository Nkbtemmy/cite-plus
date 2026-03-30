
import { Link } from 'preact-router'
import style from './style.module.scss'

const Experience = () => {
    return (
        <section class={style.experienceSection}>
            <div>
                <h2>Experiences beyond  count </h2>
                <p>Experiences beyond  count</p>
            </div>
            <div class={style.experienceCards}>
                <div class={style.experienceCard}>
                    <div style={{ backgroundImage: `url("../../assets/images/adventure.jpg")` }}>
                        {/* <img alt="exploreCard1" src="../../assets/images/adventure.jpg" /> */}
                        <Link href="/itinerary" >
                            <div class={style.cardOverlay}> </div>
                        </Link>
                    </div>
                    <h2>Recent Itineraries</h2>
                    <p>Join the upcoming itineraries</p>
                </div>

                <div class={style.experienceCard}>
                    <div style={{ backgroundImage: `url("../../assets/images/more.jpg")` }}>
                        {/* <img alt="exploreCard1" src="../../assets/images/more.jpg" /> */}
                        <Link href="/" >
                            <div class={style.cardOverlay}> </div>
                        </Link>
                    </div>
                    <h2>Upcoming Events</h2>
                    <p>Join the upcoming itineraries</p>
                </div>
                <div class={style.experienceCard}>
                    <div style={{ backgroundImage: `url("../../assets/images/custom.jpg")` }}>
                        {/* <img alt="exploreCard1" src="../../assets/images/custom.jpg" /> */}
                        <Link href="/site" >
                            <div class={style.cardOverlay}> </div>
                        </Link>
                    </div>
                    <h2>New site to explore</h2>
                    <p>Join the upcoming itineraries</p>
                </div>
            </div>
        </section>
    )
}
export default Experience;