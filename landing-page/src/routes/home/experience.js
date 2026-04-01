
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
                    <div style={{ backgroundImage: `url("https://images.pexels.com/photos/1695052/pexels-photo-1695052.jpeg?auto=compress&cs=tinysrgb&w=600")` }}>
                        {/* <img alt="exploreCard1" src="../../assets/images/adventure.jpg" /> */}
                        <Link href="/itinerary" >
                            <div class={style.cardOverlay}> </div>
                        </Link>
                    </div>
                    <h2>Recent Itineraries</h2>
                    <p>Join the upcoming itineraries</p>
                </div>

                <div class={style.experienceCard}>
                    <div style={{ backgroundImage: `url("https://images.pexels.com/photos/417074/pexels-photo-417074.jpeg?auto=compress&cs=tinysrgb&w=600")` }}>
                        {/* <img alt="exploreCard1" src="../../assets/images/more.jpg" /> */}
                        <Link href="/" >
                            <div class={style.cardOverlay}> </div>
                        </Link>
                    </div>
                    <h2>Upcoming Events</h2>
                    <p>Join the upcoming itineraries</p>
                </div>
                <div class={style.experienceCard}>
                    <div style={{ backgroundImage: `url("https://images.pexels.com/photos/1695777/pexels-photo-1695777.jpeg?auto=compress&cs=tinysrgb&w=600")` }}>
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