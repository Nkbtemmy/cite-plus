;
import style from './style.module.scss';

const ExploreCard = (props) => {


    return (
        <div class={style.exploreCard} style={{ backgroundImage: `url("${props.exploreImg}")` }} >

            <div class={style.exploreImage} >
                {/* <img src="../../../assets/images/adventure.jpg" alt=" " /> */}
                {/* <img src={props.exploreImg} alt=" " /> */}

            </div>
            <div class={style.exploreInfoHolder}>
                <div class={style.exploreInfo}>
                    <h4 class={style.exploreTitle}>{props.name}</h4>
                    <p class={style.exploreSiteCount}> {props.sitesNumber} <span> New Sites</span></p>
                </div>
            </div>
        </div>

    );
}

export default ExploreCard;
