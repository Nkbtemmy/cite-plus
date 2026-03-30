;
import style from './style.module.scss';

const LocationCard = (props) => {


    return (
        <div class={style.locationCard} style={{ backgroundImage: `url("${props.locationImg}")` }}>
            <div class={style.locationImage} >
                {/* <img src={props.locationImg} alt=" " /> */}
            </div>
            <div class={style.locationInfoHolder}>
                <div class={style.locationName}>
                    <p>{props.location}</p>
                </div>
            </div>
        </div>

    );
}

export default LocationCard;
