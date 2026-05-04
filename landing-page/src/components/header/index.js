import { Link } from 'preact-router/match';
import { useState, useEffect, useRef } from 'preact/hooks';
import { useAuth } from '../../routes/context/AuthContext';
import style from './style.module.scss';

function Header() {
	const { currentUser, isPlanner, isAdmin, logout } = useAuth();
	const [menuOpen, setMenuOpen] = useState(false);
	const [scrolled, setScrolled] = useState(false);
	const [currentPath, setCurrentPath] = useState(
		typeof window !== 'undefined' ? window.location.pathname : '/'
	);
	const menuRef = useRef(null);

	const isHome = currentPath === '/';
	const isAuthRoute =
		['/login', '/register', '/forgetpassword'].includes(currentPath) ||
		currentPath.startsWith('/verify-email/') ||
		currentPath.startsWith('/reset-password/');

	useEffect(() => {
		const onScroll = () => setScrolled(window.scrollY > 40);
		window.addEventListener('scroll', onScroll, { passive: true });
		onScroll();
		return () => window.removeEventListener('scroll', onScroll);
	}, []);

	// Keep path in sync with preact-router pushstate / popstate
	useEffect(() => {
		const syncPath = () => setCurrentPath(window.location.pathname);
		window.addEventListener('popstate', syncPath);
		window.addEventListener('pushstate', syncPath);
		window.addEventListener('replacestate', syncPath);
		return () => {
			window.removeEventListener('popstate', syncPath);
			window.removeEventListener('pushstate', syncPath);
			window.removeEventListener('replacestate', syncPath);
		};
	}, []);

	// Close menu when clicking outside
	useEffect(() => {
		if (!menuOpen) return;
		const onDocClick = (e) => {
			if (menuRef.current && !menuRef.current.contains(e.target)) {
				setMenuOpen(false);
			}
		};
		const onEsc = (e) => {
			if (e.key === 'Escape') setMenuOpen(false);
		};
		document.addEventListener('mousedown', onDocClick);
		document.addEventListener('keydown', onEsc);
		return () => {
			document.removeEventListener('mousedown', onDocClick);
			document.removeEventListener('keydown', onEsc);
		};
	}, [menuOpen]);

	// Close menu when path changes
	useEffect(() => {
		setMenuOpen(false);
	}, [currentPath]);

	// Transparent only on home page before scrolling
	const transparent = isHome && !scrolled;

	const handleLogout = () => {
		logout();
		setMenuOpen(false);
	};

	if (isAuthRoute) return null;

	return (
		<header class={[style.header, !transparent ? style.scrolled : ''].join(' ')}>
			<div class={style.headerContainer}>
				<Link href="/" class={style.brand} aria-label="CitePlus home">
					<span class={style.brandLogoWrap}>
						<img src="/assets/citeplus.png" alt="" class={style.brandLogo} />
					</span>
					<span class={style.brandWord}>CitePlus</span>
				</Link>

				<nav class={style.primaryNav} aria-label="Primary">
					<Link activeClassName={style.active} href="/itinerary">Itineraries</Link>
					<Link activeClassName={style.active} href="/site">Sites</Link>
					{isPlanner && <Link activeClassName={style.active} href="/create">Create</Link>}
					<Link activeClassName={style.active} href="/become-planner">Become Planner</Link>
				</nav>

				<div class={style.actions} ref={menuRef}>
					{!currentUser && (
						<Link href="/login" class={style.loginLink}>Sign in</Link>
					)}

					<button
						type="button"
						class={style.navButton}
						onClick={() => setMenuOpen(o => !o)}
						aria-expanded={menuOpen}
						aria-label="Open menu"
					>
						<span class={style.menuHolder}>
							<span class={style.hamburger} aria-hidden="true">
								<span /><span /><span />
							</span>
						</span>
						<span class={style.avatarHolder}>
							{currentUser?.profileImage ? (
								<img src={currentUser.profileImage} alt="" />
							) : (
								<span class={style.avatarInitial}>
									{currentUser?.firstName?.[0]?.toUpperCase() || '👤'}
								</span>
							)}
						</span>
					</button>

					{menuOpen && (
						<div class={style.navBar} role="menu">
							<nav>
								{/* Mobile-only primary links */}
								<div class={style.mobileOnly}>
									<Link href="/itinerary" role="menuitem">Itineraries</Link>
									<Link href="/site" role="menuitem">Sites</Link>
									{isPlanner && <Link href="/create" role="menuitem">Create Itinerary</Link>}
									<Link href="/become-planner" role="menuitem">Become Planner</Link>
									<div class={style.divider} />
								</div>

								{currentUser && <Link href="/bookings" role="menuitem">My Bookings</Link>}
								{currentUser && <Link href="/saved" role="menuitem">Saved</Link>}
								{currentUser && <Link href="/account" role="menuitem">Account</Link>}
								{currentUser && <Link href="/notification" role="menuitem">Notifications</Link>}
								{isAdmin && <Link href="/admin" role="menuitem">Admin Panel</Link>}
								{currentUser && <div class={style.divider} />}
								<Link href="/" role="menuitem">Help</Link>
								{!currentUser ? (
									<>
										<Link href="/login" role="menuitem">Login</Link>
										<Link href="/register" role="menuitem" class={style.primary}>
											Sign up
										</Link>
									</>
								) : (
									<a onClick={handleLogout} role="menuitem" class={style.danger}>
										Logout
									</a>
								)}
							</nav>
						</div>
					)}
				</div>
			</div>
		</header>
	);
}

export default Header;
