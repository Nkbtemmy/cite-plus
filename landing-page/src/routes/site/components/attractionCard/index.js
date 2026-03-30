;
import { Link } from 'preact-router';
import style from './style.module.scss';

const AttractionCard = (props) => {
    const id = "23-24424-Kigali";


    return (
        <Link href={`/site/v/${id}`} >
            <div class={style.locationCard}>
                <div class={style.locationImage}>
                    <img src={props.locationImage} alt=" " />
                </div>
                <div class={style.locationInfoHolder}>
                    <div class={style.locationTitle}>
                        <h1>{props.locationTitle}</h1>
                    </div>
                    <div class={style.activityList}>
                        <ul>
                            <li>Hiking <span>,</span></li>
                            <li>Archery <span>,</span></li>
                            <li>Biking <span>,</span></li>
                            <li>And more <span>,</span></li>
                        </ul>
                    </div>
                    <div class={style.hostedBy}>
                        <div class={style.hostedByImg}>
                            <div >
                                <img src={props.hostedByImg} alt="" />
                            </div>
                            <div class={style.hostedByName}>
                                <p>Itinerary hosted by <span>{props.hostedByName}</span></p>
                            </div>

                        </div>
                        <div class={style.hostedByOverview}>
                            <p>I hired a bike from Vincent in Kigali for a 4 day trip to Musanze to climb Bisoke, then to Kibuye via the Gisenyi Kin…</p>
                        </div>
                    </div>
                    <div class={style.locationName}>
                        <p>South</p>
                    </div>
                </div>
            </div>
        </Link>

    );
}

export default AttractionCard;
