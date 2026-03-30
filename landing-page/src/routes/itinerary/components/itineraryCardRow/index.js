;
import { Link } from 'preact-router';
import { useEffect, useState } from 'preact/hooks';
// import { likeIcon } from '../../../assets/SVG';
// import { useEffect, useState } from "react";
import style from './style.module.scss';
import moment from 'moment'

// Note: `user` comes from the URL, courtesy of our router
const ItineraryCardRow = (props) => {
    const id = "353-sv3-3453v3-35353";
    const [coverImage, setCoverImage] = useState('https://via.placeholder.com/300/006660/FFFFFF/?text=citeplus.com')

    useEffect(() => {
        setCoverImage(props.coverImage || '')
        return () => {
            // console.log(coverImage)
        };
    }, [coverImage, props.coverImage]);
    return (
        <Link href={`/itinerary/v/${id}`}>
            <div class={style.itineraryCard}>
                {/* <div class={style.cardHeader} style={{ backgroundImage: "url(" + `${props.coverImage}` || `../../../assets/images/new.jpg` + ")" }} > */}
                <div class={style.cardHeader} style={{ backgroundImage: `url(${coverImage || "https://via.placeholder.com/300/006660/FFFFFF/?text=citeplus.com"})` }} >
                    <div class={style.overlay}>
                        <div class={style.header}>
                            <div class={style.creatorInfo}>
                                <div class={style.imgHolder} style={{ backgroundImage: `url("../../../assets/images/new.jpg")` }}>
                                    <img src={` ${(props.creatorProfileUrl) || ''}`} alt="" />
                                </div>
                                <div class={style.creatorName}>
                                    <p>{props.creatorName}</p>
                                </div>
                            </div>
                            <div class={style.likeButton}>
                                {/* <likeIcon /> */}
                                {/* <img src="../../../assets/icons/heart.svg" /> */}
                            </div>
                            {/* Link button */}
                        </div>
                        {/* <div class={style.navigationButtons}>

                            <div class={style.leftButton}>
                                <img src="../../../assets/icons/chevron-right.svg" />
                            </div>
                            <div class={style.rightButton}>
                                <img src="../../../assets/icons/chevron-left.svg" />
                            </div>
                        </div> */}
                        {/* <div class={style.bottom}>
                            {/* <div class={style.reviews}>
                                <p>1.9k <span>reviews</span></p>
                            </div> */}
                        {/* <div class={style.navigationIndicator}>
                                <div class={style.indicators}>
                                    <div class={style.indicator}>
                                        
                                    </div>
                                    <div class={style.indicator}>
                                        
                                    </div>
                                    <div class={style.indicator}>
                                       
                                    </div>
                                    <div class={style.indicator}>
                                        
                                    </div>
                                    <div class={style.indicator}>
                                        
                                    </div>
                                </div>
                            </div> */}
                        {/* </div>  */}
                    </div>
                </div>
                {/* ItineraryCard Contents section */}
                <div div class={style.cardContent}>
                    <div class={style.itineraryStatus}>
                        <small>Time: {moment(props.launchTime).format('LL')} <span>--| {moment(props.launchTime).diff(moment(), 'days')} days <span>to go.</span></span></small>
                    </div>
                    <div class={style.titleStatus}>
                        <div class={style.itineraryTitle}>
                            <p>{props.title}</p>
                            <small>{props.description}</small>
                        </div>
                    </div>
                    <div class={style.priceDays}>
                        <div class={style.daysLeft}>
                            <small>Days for the Trip: {Object.keys(props.days).length} <span>days.</span></small>
                            <div class={style.priceTag}>
                                <p>{props.price} <span> </span></p>
                            </div>
                        </div>
                    </div>
                    {/* <div class={style.peopleInfo}>
                    <div class={style.peopleList}>
                        <div class={style.peopleHolder}>
                            <img src="../../../assets/images/person1.jpg" alt="" />
                        </div>
                        <div class={style.peopleHolder}>
                            <img src="../../../assets/images/person1.jpg" alt="" />
                        </div>
                        <div class={style.peopleHolder}>
                            <img src="../../../assets/images/person1.jpg" alt="" />
                        </div>
                        <div class={style.peopleHolder}>
                            <img src="../../../assets/images/person1.jpg" alt="" />
                        </div>

                    </div>
                    <div class={style.peopleCount}>
                        <p>and <span>12</span> other more</p>
                    </div>
                </div> */}
                    {/*   */}
                </div>

            </div>
        </Link>
    );
}

export default ItineraryCardRow;
