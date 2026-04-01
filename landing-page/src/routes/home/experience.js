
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
                    <div style={{ backgroundImage: `url("https://imgs.search.brave.com/M3X-RGZRsFRBMLV8apk7mI_m8xx9HH5_cNQZ36QlT_w/rs:fit:860:0:0:0/g:ce/aHR0cDovL3d3dy5z/YWZhcmlzcndhbmRh/c2FmYXJpLmNvbS93/cC1jb250ZW50L3Vw/bG9hZHMvMjAyMS8w/OS9WaXNpdC1Sd2Fu/ZGEtRXRobm9ncmFw/aGljLU11c2V1bS04/MDB4NDgwLTEtNzUw/eDQ1MC5qcGc?auto=compress&cs=tinysrgb&w=600")` }}>
                        {/* <img alt="exploreCard1" src="../../assets/images/adventure.jpg" /> */}
                        <Link href="/itinerary" >
                            <div class={style.cardOverlay}> </div>
                        </Link>
                    </div>
                    <h2>Recent Itineraries</h2>
                    <p>Join the upcoming itineraries</p>
                </div>

                <div class={style.experienceCard}>
                    <div style={{ backgroundImage: `url("https://imgs.search.brave.com/BEtwGnlcarsYx_n7rVfy-b0KDhM7FHkqCWwSr1HWHoI/rs:fit:860:0:0:0/g:ce/aHR0cHM6Ly9pY29u/aWNhZnJpY2FzYWZh/cmlzLmNvbS93cC1j/b250ZW50L3VwbG9h/ZHMvMjAyNS8wNC9D/b21iaW5pbmctS2li/ZWhvLVBpbGdyaW1h/Z2Utd2l0aC1Hb3Jp/bGxhLVNhZmFyaS1p/bi1Sd2FuZGEtMTAy/NHg2NzUuanBnP3g3/MzI1Mw?auto=compress&cs=tinysrgb&w=600")` }}>
                        {/* <img alt="exploreCard1" src="../../assets/images/more.jpg" /> */}
                        <Link href="/" >
                            <div class={style.cardOverlay}> </div>
                        </Link>
                    </div>
                    <h2>Upcoming Events</h2>
                    <p>Join the upcoming itineraries</p>
                </div>
                <div class={style.experienceCard}>
                    <div style={{ backgroundImage: `url("https://imgs.search.brave.com/6TPw_zHMDuxDYwzvpfcbm58V6BUNUGGjlnFsXp-1oyA/rs:fit:860:0:0:0/g:ce/aHR0cHM6Ly9hZnJp/Y2FmYXJtaW5nLmlu/Zm8vd3AtY29udGVu/dC91cGxvYWRzLzIw/MjQvMDkvYnVsbC1j/YWxmLWhlaWZlci1r/by0xNjIyNDAuanBl/Zw?auto=compress&cs=tinysrgb&w=600")` }}>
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