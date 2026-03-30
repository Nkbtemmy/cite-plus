;
import { Link } from 'preact-router';
// import MapCite from '../components/map';
import ItineraryCardColmun from './components/itineraryCardColumn';
import ItineraryCardRow from './components/itineraryCardRow';
import style from './style.module.scss';
import ChipsArray from './components/chip';
import { useEffect, useState } from 'preact/hooks';
import { DataBase } from '../../firebase';

import Skeleton from '@material-ui/lab/Skeleton';


// Note: `user` comes from the URL, courtesy of our router
const fetchData = async () => {

	const docs = (await DataBase
		.collection('itineraries')
		.get()).docs;
	return docs.map(doc => doc.data());

}
const Itinerary = () => {
	const [itineraries, setItineraries] = useState([]);
	const [isLoading, setIsLoading] = useState(false);

	useEffect(() => {
		fetchData().then(data => setItineraries(data));
		setIsLoading(true)

	}, []);

	// console.log(itineraries);

	return (
		<>

			{
				!isLoading ? (<div>Loading....</div>) : (

					<>
						<div class={style.itinerary}>
							<div class={style.leftSide}>
								<div class={style.headerInfo}>
									<div class={style.pageTitle}>
										<h1>Itineraries</h1>

									</div>
									<div class={style.tagContainer}>
										<div>
											<h4>Sort by Location</h4>
										</div>

										<ChipsArray />
									</div>

								</div>
								<div class={style.selectedArea}>
									<div class={style.locationSelected}>
										<h2>Kigali</h2>

									</div>
									<div class={style.showAll}><Link href="">show<span>(</span>{itineraries.length}<span>)</span></Link></div>
								</div>
								<div class={style.itineraryRow}>
									{/* List of itinerary */}

									{itineraries.length < 1 ? <>
										<Skeleton class={style.skeleton} variant="rect" width={310} height={218} animation="wave" />
										<Skeleton class={style.skeleton} variant="rect" width={310} height={218} animation="wave" />
										<Skeleton class={style.skeleton} variant="rect" width={310} height={218} animation="wave" />
										<Skeleton class={style.skeleton} variant="rect" width={310} height={218} animation="wave" />
									</>
										: itineraries.map((itinerary) => <ItineraryCardRow key={itinerary.title} {...itinerary} />)}
								</div>
								{/* <div class={style.itineraryColumnHeader}>
									<div>
										<h3>Nearby</h3>
									</div>
								</div>

								<div class={style.itineraryColumn}>
									<ItineraryCardColmun />
									<ItineraryCardColmun />
									<ItineraryCardColmun />
									<ItineraryCardColmun />
								</div> */}


							</div>

							{/* <div class={style.rightSide}>
								<div class={style.mapContainer}>
									<MapCite />

								</div>
							</div> */}
						</div>
					</>
				)

			}
		</>
	);
}

export default Itinerary;
