;
import { Link } from 'preact-router';
import style from './style.module.scss'
import Gallery from '../components/gallery';
import CustomSpinner from '../components/gallery/spinner';




function ViewItinerary() {

    function makeUnsplashSrc(id) {
        return `https://images.unsplash.com/photo-${id}?dpr=2&auto=format&w=1024&h=1024`
    }
    function makeUnsplashSrcSet(id, size) {
        return `https://images.unsplash.com/photo-${id}?dpr=2&auto=format&w=${size} ${size}w`
    }
    function makeUnsplashThumbnail(id, orientation = 'landscape') {
        const dimensions = orientation === 'square' ?
            'w=300&h=300' :
            'w=240&h=159'

        return `https://images.unsplash.com/photo-${id}?dpr=2&auto=format&crop=faces&fit=crop&${dimensions}`
    }

    const THEMED_IMAGES = [
        { id: '1506773090264-ac0b07293a64', caption: 'Photo by Dan Grinwis', orientation: 'square', useForDemo: true },
        { id: '1482398650355-d4c6462afa0e', caption: 'Photo by Andrew Neel', orientation: 'landscape', useForDemo: true },
        { id: '1514949823529-bdcc933a9339', caption: 'Photo by Kristopher Roller', orientation: 'landscape', useForDemo: true },
        { id: '1503293962593-47247718a17a', caption: 'Photo by Jeremy Bishop', orientation: 'landscape', useForDemo: true },
        { id: '1509914398892-963f53e6e2f1', caption: 'Photo by Linus Nylund', orientation: 'landscape', useForDemo: true },
    ]


    const theme = {
        // container
        container: {
            background: 'rgba(255, 255, 255, .9)'
        },

        // arrows
        arrow: {
            backgroundColor: 'rgba(255, 255, 255, .8)',
            fill: '#222',
            opacity: .6,
            transition: 'opacity 200ms',

            ':hover': {
                opacity: 1,
            }
        },
        arrow__size__medium: {
            borderRadius: 40,
            height: 40,
            marginTop: -20,

            '@media (min-width: 768px)': {
                height: 70,
                padding: 15,
            }
        },
        arrow__direction__left: { marginLeft: 10 },
        arrow__direction__right: { marginRight: 10 },
        close: {
            fill: '#d40000',
            opacity: .6,
            transition: 'all 200ms',
            ':hover': {
                opacity: 1
            }
        },

        // footer
        footer: {
            color: '#000'
        },
        footerCount: {
            color: 'rgba(0, 0, 0, .6)'
        },

        // thumbnails
        thumbnail: {

        },
        thumbnail__active: {
            boxShadow: '0 0 0 2px #00d8ff'
        }
    };

    return (
        <div class={style.viewItineraryPage}>
            {/* ViewItinerary
            {props.id} */}
            <div class={style.container}>
                {/* Back to all itinerary container */}
                <div class={style.navigationContainer}>
                    <Link href="/itinerary" alt="All Itinerary"> All Itineraries(20)</Link>
                </div>

                {/* Itinerary information container */}
                <div class={style.itineraryInfoContainer}>
                    <div class={style.itineraryTitle}>
                        <h2>Kabuye Mountain hiking - 2days…</h2>
                        <span class={style.itineraryStatus}><p>Ongoing</p></span>
                    </div>
                    <div class={style.itineraryGallery}>
                        {/* Image Views packages */}
                        <Gallery
                            imgs={THEMED_IMAGES.map(({ caption, id, orientation, useForDemo }) => ({
                                src: makeUnsplashSrc(id),
                                thumbnail: makeUnsplashThumbnail(id, orientation),
                                srcSet: [
                                    makeUnsplashSrcSet(id, 1024),
                                    makeUnsplashSrcSet(id, 800),
                                    makeUnsplashSrcSet(id, 500),
                                    makeUnsplashSrcSet(id, 320),
                                ],
                                caption,
                                orientation,
                                useForDemo,
                            }))}
                            theme={theme}
                            spinner={CustomSpinner}
                            spinnerColor={'#d40000'}
                            spinnerSize={150}
                            showThumbnails
                        />
                    </div>
                    <div class={style.itineraryInformation}>
                        <div class={style.itineraryCreatorInfo}>
                            <h3>Itinerary created by <span>Rupira Manzi</span></h3>
                            <div class={style.imageHolder}>
                                <img src="../../assets/images/adventure.jpg" alt="" />
                            </div>
                        </div>
                        <div class={style.itineraryInfoRow}>
                            <div class={style.itineraryInformationLeft}>
                                {/* itinerary Information to fetched from endpoints */}
                                <div class={style.itineraryCiteInfo}>
                                    <div class={style.activities}>
                                        <h4>Activities</h4>
                                        <div class={style.activity}>
                                            <img src="../../assets/icons/icon.png" alt="" />
                                            <p>activity 1</p>
                                        </div>
                                        <div class={style.activity}>
                                            <img src="../../assets/icons/icon.png" alt="" />
                                            <p>activity 2</p>
                                        </div>
                                        <div class={style.activity}>
                                            <img src="../../assets/icons/icon.png" alt="" />
                                            <p>activity 3</p>
                                        </div>
                                    </div>
                                    <div class={style.activities}>
                                        <h4>Specialities</h4>
                                        <div class={style.activity}>
                                            <img src="../../assets/icons/icon.png" alt="" />
                                            <p>Food 1</p>
                                        </div>
                                        <div class={style.activity}>
                                            <img src="../../assets/icons/icon.png" alt="" />
                                            <p>Rwandan art 2</p>
                                        </div>
                                        <div class={style.activity}>
                                            <img src="../../assets/icons/icon.png" alt="" />
                                            <p>Pool 3</p>
                                        </div>
                                    </div>

                                </div>

                            </div>
                            <div class={style.itineraryInformationRight}>
                                {/*  */}
                                <div class={style.itineraryCardInformation}>
                                    <div class={style.itineraryPrice}>
                                        <h3>60,000 Rwf</h3>
                                    </div>
                                    <div class={style.itineraryAdventures}>
                                        <h5>Adventurers</h5>
                                        <div class={style.peopleInfo}>
                                            <div class={style.peopleList}>
                                                <div class={style.peopleHolder}>
                                                    <img src="../../assets/images/person1.jpg" alt="" />
                                                </div>
                                                <div class={style.peopleHolder}>
                                                    <img src="../../assets/images/person1.jpg" alt="" />
                                                </div>
                                                <div class={style.peopleHolder}>
                                                    <img src="../../assets/images/person1.jpg" alt="" />
                                                </div>
                                                <div class={style.peopleHolder}>
                                                    <img src="../../assets/images/person1.jpg" alt="" />
                                                </div>

                                            </div>
                                            <div class={style.peopleCount}>
                                                <p>and <span>12</span> other more</p>
                                            </div>
                                        </div>
                                    </div>
                                    <div class={style.itineraryDaysLeft}>
                                        <h5>Days Left</h5>
                                        <p><span>12</span> days</p>

                                    </div>
                                    <div class={style.bookSeat}>
                                        <div class={style.bookButtonRow}>
                                            <button class={style.bookBtn}>Book a Seat</button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div class={style.itineraryMoreInformation}>
                            <div class={style.informationHolder}>
                                <h3>Need Information</h3>
                                <p>But I must explain to you how all this mistaken idea of denouncing pleasure and praising pain was born and I will give you a complete account of the system, and expound the actual teachings of the great explorer of the truth, the master-builder of human happiness. No one rejects, dislikes, or avoids pleasure itself, because it is pleasure, but because those who do not know how to pursue pleasure rationally encounter consequences that are extremely painful. Nor again is there anyone who loves or pursues or desires to obtain pain of itself, because it is pain, but because occasionally circumstances occur in which toil and pain can procure him some great pleasure. To take a trivial example, which of us ever undertakes laborious physical exercise, except to obtain some advantage from it? But who has any right to find fault with a man who chooses to enjoy a pleasure that has no annoying consequences, or one who avoids a pain that produces no resultant pleasure? On the other hand, we denounce with righteous indignation and dislike men who are so beguiled and demoralized by the charms of pleasure of the moment, so blinded by desire, that they cannot foresee the pain and trouble that are bound to ensue; and equal blame belongs to those who fail in their duty through weakness of will, which is the same as saying through shrinking from toil and pain.</p>
                            </div>

                            <div class={style.informationHolder}>
                                <h3>Terms and Conditions</h3>
                                <p>But I must explain to you how all this mistaken idea of denouncing pleasure and praising pain was born and I will give you a complete account of the system, and expound the actual teachings of the great explorer of the truth, the master-builder of human happiness. No one rejects, dislikes, or avoids pleasure itself, because it is pleasure, but because those who do not know how to pursue pleasure rationally encounter consequences that are extremely painful. Nor again is there anyone who loves or pursues or desires to obtain pain of itself, because it is pain, but because occasionally circumstances occur in which toil and pain can procure him some great pleasure. To take a trivial example, which of us ever undertakes laborious physical exercise, except to obtain some advantage from it? But who has any right to find fault with a man who chooses to enjoy a pleasure that has no annoying consequences, or one who avoids a pain that produces no resultant pleasure? On the other hand, we denounce with righteous indignation and dislike men who are so beguiled and demoralized by the charms of pleasure of the moment, so blinded by desire, that they cannot foresee the pain and trouble that are bound to ensue; and equal blame belongs to those who fail in their duty through weakness of will, which is the same as saying through shrinking from toil and pain.</p>
                            </div>
                        </div>
                    </div>
                </div>


            </div>
        </div>
    )
}

export default ViewItinerary
