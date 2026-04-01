;
import ExploreCard from './components/exploreCard';
import LocationCard from './components/locationCard';
import AttractionCard from './components/attractionCard';

import style from './style.module.scss';

// Note: `user` comes from the URL, courtesy of our router
const Sites = () => {


	return (
		<div class={style.sitePage}>
			<div class={style.pageContainer}>
				<h1>Explore <span>Sites</span></h1>
				<section>
					<h3>Browser by Activities</h3>
					<div class={style.exploreContainer}>
						<ExploreCard exploreImg="../../assets/images/new.jpg" name="New" sitesNumber="12" />
						<ExploreCard exploreImg="../../assets/images/cultural.jpg" name="Cultural" sitesNumber="23" />
						<ExploreCard exploreImg="../../assets/images/adventure.jpg" name="Adventure" sitesNumber="8" />
						<ExploreCard exploreImg="../../assets/images/custom.jpg" name="Custom" sitesNumber="2" />
						<ExploreCard exploreImg="../../assets/images/hybrid.jpg" name="Hybrid" sitesNumber="4" />
						<ExploreCard exploreImg="../../assets/images/more.jpg" name="More" sitesNumber="2" />
					</div>
				</section>
				<section>
					<h3>Browser by Location</h3>
					<div class={style.exploreContainer}>
						<LocationCard locationImg="../../assets/images/south.jpg" location="South Province" />
						<LocationCard locationImg="../../assets/images/kigali.jpg" location="Kigali Province" />
						<LocationCard locationImg="../../assets/images/north.jpg" location="North Province" />
						<LocationCard locationImg="../../assets/images/east.jpg" location="eastern Province" />
						<LocationCard locationImg="../../assets/images/west.jpg" location="western Province" />
					</div>
				</section>
				<section>
					<h3>Top Attractions</h3>
					<div class={style.attractionContainer}>
						<AttractionCard
							locationImage="../../assets/images/kigali.jpg"
							locationTitle="Kabuye Montain Hiking "
							hostedByImg="../../assets/images/hybrid.jpg"
							hostedByName="Image Rwanda"
						/>

						<AttractionCard
							locationImage="../../assets/images/adventure.jpg"
							locationTitle="Nyungwe Canopy trail "
							hostedByImg="../../assets/images/south.jpg"
							hostedByName="Image Rwanda"
						/>

						<AttractionCard
							locationImage="../../assets/images/east.jpg"
							locationTitle="Birding at Gishwati natural forest"
							hostedByImg="../../assets/images/west.jpg"
							hostedByName="Image Rwanda"
						/>

					</div>
				</section>
			</div>
		</div>
	);
}

export default Sites;
