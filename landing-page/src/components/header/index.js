import { Link } from 'preact-router/match';
import { useState, useEffect } from 'preact/hooks';
import { useAuth } from '../../routes/context/AuthContext';
import style from './style.module.scss';

function Header() {
	const { currentUser, isPlanner, isAdmin, logout } = useAuth();
	const [showNav, setShowNav] = useState(false);
	const [scrolled, setScrolled] = useState(false);

	const isHome = typeof window !== 'undefined' && window.location.pathname === '/';

	useEffect(() => {
		const onScroll = () => setScrolled(window.scrollY > 40);
		window.addEventListener('scroll', onScroll, { passive: true });
		// Reset on mount in case page doesn't start at top
		onScroll();
		return () => window.removeEventListener('scroll', onScroll);
	}, []);

	const handleNavState = () => setShowNav(!showNav);

	// Transparent only on home page before scrolling
	const transparent = isHome && !scrolled;

	return (
		<header class={[style.header, !transparent ? style.scrolled : ''].join(' ')}>
			<div class={style.headerContainer}>
				<Link href="/" class={style.brand}>
					<span class={style.brandLogoWrap}>
						<img src="/assets/citeplus.png" alt="" class={style.brandLogo} />
					</span>
					<span class={style.brandWord}>CitePlus</span>
				</Link>

				<div class={style.navLinks}>
					<nav>
						<Link activeClassName={style.active} href="/itinerary">Itineraries</Link>
						<Link activeClassName={style.active} href="/site">Sites</Link>
						{isPlanner && <Link activeClassName={style.active} href="/create">Create</Link>}
						<Link activeClassName={style.active} href="/become-planner">Become Planner</Link>
					</nav>
					<div class={style.signHolder}>
						<div class={style.navButton} onClick={handleNavState}>
							<div class={style.menuHolder}>
								<img src="../../../../assets/icons/menu.png" alt="menu" />
							</div>
							<div class={style.avatarHolder}>
								<img src={currentUser?.profileImage || '../../../../assets/icons/person.png'} alt="avatar" />
							</div>
						</div>
					</div>
				</div>
			</div>

			<div class={style.navHolder}>
				{showNav && (
					<Navigation
						parentCallBack={handleNavState}
						isAdmin={isAdmin}
						currentUser={currentUser}
						logout={logout}
					/>
				)}
			</div>
		</header>
	);
}

const Navigation = ({ parentCallBack, isAdmin, currentUser, logout }) => {
	const close = () => parentCallBack();

	const handleLogout = () => {
		logout();
		close();
	};

	return (
		<div class={style.navBar}>
			<nav>
				{currentUser && <Link onClick={close} href="/saved">Saved</Link>}
				{currentUser && <Link onClick={close} href="/account">Account</Link>}
				{currentUser && <Link onClick={close} href="/dashboard">My Bookings</Link>}
				{currentUser && <Link onClick={close} href="/notification">Notifications</Link>}
				{isAdmin && <Link onClick={close} href="/admin">Admin Panel</Link>}
				<Link onClick={close} href="/">Help</Link>
				{!currentUser
					? <Link onClick={close} href="/login">Login</Link>
					: <a onClick={handleLogout} href="/login" style={{ cursor: 'pointer' }}>Logout</a>
				}
			</nav>
		</div>
	);
};

export default Header;
