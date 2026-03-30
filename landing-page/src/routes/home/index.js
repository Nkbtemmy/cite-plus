;
import { route } from 'preact-router';
import style from './style.module.scss';
import { useState } from 'preact/hooks';
import ModalVideo from 'react-modal-video'
import "react-modal-video/scss/modal-video.scss";
import Explore from './explore';
import Testimonials from './testimonials';
import Pitching from './pitching';
import Experience from './experience';
import QuestionAndAns from './question';
import Footer from '../../components/footer';



const Home = () => {

	const [isOpen, setOpen] = useState(false)


	return (

		<div class={style.home}>

			<section class={style.heroSection}>
				<div class={style.artwork} >
					<img alt="backgroundImage" src="../../assets/images/north.jpg" />
				</div>
				<div class={style.heroMessage}>
					<h1>Expand your horizons
						while doing good
						experiences.</h1>

					<div class={style.callToAction} >
						<button class={style.whyButton} onClick={() => setOpen(true)}><img src="../../assets/icons/play_circle.png" alt="Play" /> Why citePlus</button>

						<button onClick={() => route("/itinerary")} class={style.joinButton}>Join Itinerary</button>
					</div>
				</div>
			</section>
			<Explore />
			<Testimonials />
			<Pitching />
			<Experience />
			<QuestionAndAns />


			<ModalVideo channel='youtube' autoplay isOpen={isOpen} videoId="5FVO3IHwIzw" onClose={() => setOpen(false)} />




		</div>
	);
};

export default Home;
