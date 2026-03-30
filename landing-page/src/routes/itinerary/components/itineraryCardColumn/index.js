;
import { Link } from 'preact-router';
// import { likeIcon } from '../../../assets/SVG';
// import { useEffect, useState } from "react";
import style from './style.module.scss';

// Note: `user` comes from the URL, courtesy of our router
const ItineraryCardColmun = () => {
    const id = "353-sv3-3453v3-35353";




    return (
        <div class={style.itineraryCard}>
            <div class={style.cardHeader} style={{ backgroundImage: `url("../../../assets/images/new.jpg")` }}>
                <div class={style.overlay}>
                    <div class={style.header}>
                        <div class={style.creatorInfo}>
                            <div class={style.imgHolder} style={{ backgroundImage: `url("../../../assets/images/new.jpg")` }}>
                                {/* <img src="../../../assets/images/custom.jpg" alt="" /> */}
                            </div>
                            <div class={style.creatorName}>
                                <p>Image Rwanda</p>
                            </div>
                        </div>
                        <div class={style.likeButton}>
                            {/* <likeIcon /> */}
                            {/* <img src="../../../assets/icons/heart.svg" /> */}
                        </div>
                        {/* Link button */}
                    </div>
                    <div class={style.navigationButtons}>

                        <div class={style.leftButton}>
                            <img src="../../../assets/icons/chevron-right.svg" />
                        </div>
                        <div class={style.rightButton}>
                            <img src="../../../assets/icons/chevron-left.svg" />
                        </div>
                    </div>
                    <div class={style.bottom}>
                        <div class={style.reviews}>
                            <p>1.9k <span>reviews</span></p>
                        </div>
                        <div class={style.navigationIndicator}>
                            <div class={style.indicators}>
                                <div class={style.indicator}>
                                    .
                                </div>
                                <div class={style.indicator}>
                                    .
                                </div>
                                <div class={style.indicator}>
                                    .
                                </div>
                                <div class={style.indicator}>
                                    .
                                </div>
                                <div class={style.indicator}>
                                    .
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            {/* ItineraryCard Contents section */}
            <div class={style.cardContent}>
                <div class={style.titleStatus}>
                    <div class={style.itineraryTitle}>
                        <p>Kabuye Mountain hiking jumping ringing…</p>
                    </div>
                    <div class={style.itineraryStatus}>
                        <small>ongoing</small>
                    </div>
                </div>
                <div class={style.priceDays}>
                    <div class={style.daysLeft}>
                        <p>2 days <span>Left</span></p>
                    </div>
                    <div class={style.priceTag}>
                        <p>60,000 <span>RWF</span></p>
                    </div>
                </div>
                <div class={style.peopleInfo}>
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
                </div>
                <div class={style.itineraryButtons}>
                    <div class={style.bookButtonRow}>
                        <button class={style.bookBtn}>Book a Seat</button>
                    </div>
                    <div class={style.bookButtonRow}>

                        <button class={style.viewDetailBtn}>
                            <Link href={`/itinerary/v/${id}`}>View Details</Link>
                        </button>
                    </div>
                </div>
            </div>

        </div>
    );
}

export default ItineraryCardColmun;
