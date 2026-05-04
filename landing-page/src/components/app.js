import { Router } from 'preact-router';
import AsyncRoute from 'preact-async-route';
import Header from './header';
// import Footer from './footer';
// import LoadingScreen from './loadingScreen';
import { AuthProvider } from '../routes/context/AuthContext';
import CreateItinerary from '../routes/create';
import ForgetPassword from '../routes/forgetPassword';
import ViewSite from '../routes/site/v';
import ViewItinerary from '../routes/itinerary/v';
import Dashboard from '../routes/dashboard';
import Register from '../routes/register';
import Login from '../routes/login';
import Sites from '../routes/site';
import Itinerary from '../routes/itinerary';
import Home from '../routes/home';
import BecomePlanner from '../routes/becomePlanner';
import { ItineraryProvider } from '../routes/itinerary/context/ItineraryContext';
import Admin from '../routes/admin';
import Legal from '../routes/legal';
import About from '../routes/about';
import Contact from '../routes/contact';
import NotFound from '../routes/notFound';
import VerifyEmail from '../routes/verifyEmail';
import ResetPassword from '../routes/resetPassword';
import Footer from './footer';


// const store = createStore(model);
function App() {

	const handleRouteChange = () => {
		// Scroll to top on every navigation so the destination page starts at the top
		if (typeof window !== 'undefined') {
			window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
		}
	};

	return (

		<AuthProvider>
			<ItineraryProvider>
				<div id="app">
					<Header />
					<Router onChange={handleRouteChange}>

						{/* <AsyncRoute
						path="/site"
						getComponent={() => import('../routes/site').then(module => module.default)}
						loading={() => <LoadingScreen />}
					/> */}
						<Sites exact path="/site" />

						{/* <AsyncRoute
						path="/login"
						loading={() => <LoadingScreen />}
						getComponent={() => import('../routes/login').then(module => module.default)}
					/> */}
						<Login exact path="/login" />

						{/* <AsyncRoute
						path="/register"
						getComponent={() => import('../routes/register').then(module => module.default)}
						loading={() => <LoadingScreen />}
					/> */}
						<Register exact path="/register" />

						{/* User-facing protected area lives at /bookings (not /dashboard,
						   which nginx routes to the React admin dashboard app). */}
						<Dashboard exact path="/bookings" />

						{/* <AsyncRoute
						path="/account"
						getComponent={() => import('../routes/dashboard').then(module => module.default)}
						loading={() => <LoadingScreen />}
					/> */}
						<Dashboard exact path="/account" />

						{/* <AsyncRoute
						path="/saved"
						getComponent={() => import('../routes/dashboard').then(module => module.default)}
						loading={() => <LoadingScreen />}
					/> */}
						<Dashboard exact path="/saved" />

						{/* <AsyncRoute
						path="/notification"
						getComponent={() => import('../routes/dashboard').then(module => module.default)}
						loading={() => <LoadingScreen />}
					/> */}
						<Dashboard exact path="/notification" />

						{/* <AsyncRoute
						path="/itinerary/v/:id"
						getComponent={() => import('../routes/itinerary/v').then(module => module.default)}
						loading={() => <LoadingScreen />}
					/> */}

						<ViewItinerary exact path="/itinerary/v/:id" />

						{/* <AsyncRoute
						path="/itinerary"
						getComponent={() => import('../routes/itinerary').then(module => module.default)}
						loading={() => <LoadingScreen />}
					/> */}
						<Itinerary exact path="/itinerary" />

						{/* <AsyncRoute
						path="/site/v/:id"
						getComponent={() => import('../routes/site/v').then(module => module.default)}
						loading={() => <LoadingScreen />}
					/> */}
						<ViewSite exact path="/site/v/:id" />

						{/* <AsyncRoute
						path="/forgetpassword"
						getComponent={() => import('../routes/forgetPassword').then(module => module.default)}
						loading={() => <LoadingScreen />}
					/> */}
						<ForgetPassword exact path="/forgetpassword" />

						{/* <AsyncRoute
						path="/create"
						getComponent={() => import('../routes/create/index').then(module => module.default)}
						loading={() => <LoadingScreen />}
					/> */}
						<CreateItinerary exact path='/create' />
						<BecomePlanner exact path='/become-planner' />

						<Home exact path="/" />
						<Admin exact path="/admin" />

						{/* Legal pages */}
						<Legal exact path="/terms"   kind="terms"   />
						<Legal exact path="/privacy" kind="privacy" />
						<Legal exact path="/cookies" kind="cookies" />

						{/* Marketing pages */}
						<About   exact path="/about"   />
						<Contact exact path="/contact" />

						{/* Email-verification & password-reset (token in URL) */}
						<VerifyEmail   path="/verify-email/:token"   />
						<ResetPassword path="/reset-password/:token" />

						{/* Catch-all 404 */}
						<NotFound default />

					</Router>
					<Footer />
				</div>
			</ItineraryProvider>
		</AuthProvider>
	);
}

export default App;
