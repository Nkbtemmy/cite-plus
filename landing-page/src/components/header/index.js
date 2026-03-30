;
import { Link } from 'preact-router/match';
import { useEffect, useState } from 'preact/hooks';
import { DataBase, Auth } from '../../firebase';
import { useAuth } from '../../routes/context/AuthContext';

// import Navigation from './navigation';
// import { createIcon, mapIcon, navigationIcon } from '../../assets/SVG';
import style from './style.module.scss';


const getUserInfos = async ({ currentUser }) => {
	if (!currentUser) {
		console.warn("No user logged in")
		return
	}
	const sitesRef = DataBase.collection('users').where("user_id", "==", `${currentUser?.uid}`)
	const sitesSnap = await sitesRef.get()
	if (sitesSnap.empty) {
		console.log("no such document")
		return
	}
	return await sitesSnap.docs.map(doc => doc.data())
}

function Header() {
	const { currentUser } = useAuth();
	const [showNav, setShowNav] = useState(false);
	const [isAdmin, setIsAdmin] = useState('')
	const [isLoading, setIsLoading] = useState(false)

	const handleNavState = () => {
		return setShowNav(!showNav);
	}



	useEffect(() => {
		setIsLoading(true)
		getUserInfos({ currentUser }).then(data => setIsAdmin(data ? data[0].isAdmin : ""))
		setIsLoading(false)
	}, [currentUser])
	return (
		<header class={style.header}>
			<div class={style.headerContainer}>
				<Link href="/"><h1>CitePlus</h1></Link>

				<div class={style.navLinks}>
					<nav>
						<Link activeClassName={style.active} href="/itinerary">Itineraries</Link>
						<Link activeClassName={style.active} href="/site">Sites</Link>
						{!isAdmin ? "" : <Link activeClassName={style.active} href="/create">Create</Link>}
						{/* <Link activeClassName={style.active} href="/create"> Create Itinerary</Link> */}
					</nav>
					<div class={style.signHolder}>
						<div class={style.navButton} onClick={handleNavState}>
							<div class={style.menuHolder}>
								<img src="../../../../assets/icons/menu.png" alt="menu" />
							</div>
							<div class={style.avatarHolder}>
								<img src={`${currentUser?.photoURL || '../../../../assets/icons/person.png'} `} alt="avatar" />
							</div>
						</div>


					</div>
				</div>

			</div>
			<div class={style.navHolder}>
				{showNav ? <Navigation parentCallBack={handleNavState} isAdmin={isLoading ? false : isAdmin} /> : !showNav}
			</div>

		</header>
	)
}


const Navigation = (props) => {

	const { currentUser } = useAuth();


	const sendNavState = () => {
		return props.parentCallBack();
	}
	function logout() {
		return Auth.signOut(), props.parentCallBack();
	}

	return (
		<div class={style.navBar} >
			<nav>
				{/* <Link onClick={sendNavState} href="/itinerary" alt="itineraries"> Itineraries </Link> */}
				{!currentUser ? "" : <Link onClick={sendNavState} href="/saved" alt="Saved itineraries"> Saved </Link>}
				{!currentUser ? "" : <Link onClick={sendNavState} href="/account" alt="Account settings"> Account </Link>}
				{!currentUser ? "" : <Link onClick={sendNavState} href="/notification" alt="Notification"> Notification </Link>}
				{(currentUser && props.isAdmin) ? <Link onClick={sendNavState} href="/admin" alt="Notification"> Admin </Link> : ""}
				<Link onClick={sendNavState} href="/" alt="Help"> Help </Link>
				{!currentUser ? <Link onClick={sendNavState} href="/login" alt="Logout"> Login </Link> : <Link onClick={logout} href="/login" alt="Logout"> Logout </Link>}
			</nav>
		</div>
	);
}


export default Header;
