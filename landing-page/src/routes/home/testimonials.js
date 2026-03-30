
import style from './style.module.scss'
const Testimonials = () => {
    return (
        <section class={style.testimonialSection}>
            <div>
                <h2>Other’s Experiences </h2>
                <p>Explore with friends and get good experiences.</p>
                <div class={style.testimonialContainer}>
                    <div class={style.cardBox}>
                        <div class={style.testimonialCardBack}>
                            {/*  */}
                        </div>
                        <div class={style.testimonialCard}>
                            <div class={style.quote}>
                                <h1>"</h1>
                            </div>
                            <p>Find the right place and The right team for your next adventure.Find the right place and The right team for your next adventure.</p>
                            <img src="../../assets/images/person1.jpg" alt="" />
                            <h4>Firstname Lastname</h4>
                        </div>
                    </div>

                    <div class={style.cardBox}>
                        <div class={style.testimonialCardBack}>
                            {/*  */}
                        </div>
                        <div class={style.testimonialCard}>
                            <div class={style.quote}>
                                <h1>"</h1>
                            </div>
                            <p>Find the right place and The right team for your next adventure.Find the right place and The right team for your next adventure.</p>
                            <img src="../../assets/images/person1.jpg" alt="" />
                            <h4>Firstname Lastname</h4>
                        </div>
                    </div>

                    <div class={style.cardBox}>
                        <div class={style.testimonialCardBack}>
                            {/*  */}
                        </div>
                        <div class={style.testimonialCard}>
                            <div class={style.quote}>
                                <h1>"</h1>
                            </div>
                            <p>Find the right place and The right team for your next adventure.Find the right place and The right team for your next adventure.</p>
                            <img src="../../assets/images/person1.jpg" alt="" />
                            <h4>Firstname Lastname</h4>
                        </div>
                    </div>



                </div>
            </div>
        </section>
    )
}
export default Testimonials