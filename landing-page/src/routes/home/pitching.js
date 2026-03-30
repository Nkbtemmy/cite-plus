
import { route } from 'preact-router';
import style from './style.module.scss'
const Pitching = () => {
    return (
        <section class={style.pitchSection}>
            <div class={style.pitchContainer}>
                <div class={style.pitchBack} style={{ backgroundImage: `url("../../assets/images/pitch.jpg")` }}>
                    {/* <img src="../../assets/images/pitch.jpg" alt="" /> */}
                </div>
                <div class={style.pitchInfo}>
                    <h1>Pitching idea To make them join.</h1>
                    <p>Turn your time into your next Adventurous</p>
                    <button onClick={() => route("/login")} >Join now</button>
                </div>
            </div>
        </section>
    )
}
export default Pitching;