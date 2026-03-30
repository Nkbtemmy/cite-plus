
import style from './style.module.scss'
const Explore = () => {
    return (

        <section class={style.exploreSection}>
            <div class={style.patternHolderOne}>
                <img src="../../assets/icons/pattern1.png" />
            </div>
            <div>
                <h2>
                    Explore everywhere

                </h2>
                <p>Explore with friends and get good experiences.</p>
                <div class={style.exploreCards}>
                    <div class={style.exploreCard} >
                        <div class={style.exploreCardImage}>
                            <img alt="exploreCard1" src="../../assets/images/adventure.jpg" />

                        </div>
                        <p>Join Adventure</p>
                    </div>
                    <div class={style.exploreCard} >
                        <div class={style.exploreCardImage}>
                            <img alt="exploreCard1" src="../../assets/images/custom.jpg" />
                        </div>
                        <p>Great Combo</p>
                    </div>
                    <div class={style.exploreCard} >
                        <div class={style.exploreCardImage}>
                            <img alt="exploreCard1" src="../../assets/images/more.jpg" />
                        </div>
                        <p>City tours</p>
                    </div>
                    <div class={style.exploreCard} >
                        <div class={style.exploreCardImage}>
                            <img alt="exploreCard1" src="../../assets/images/west.jpg" />
                        </div>
                        <p>Great Hikes</p>
                    </div>


                </div>

            </div>
            <div class={style.patternHolderTwo}>
                <img src="../../assets/icons/pattern1.png" />
            </div>
        </section>
    )
}
export default Explore;