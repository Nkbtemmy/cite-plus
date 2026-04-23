
import { route } from 'preact-router'
import { useEffect } from 'preact/hooks'
import { useAuth } from '../context/AuthContext'

const Admin = () => {
    const { currentUser, isAdmin } = useAuth()

    useEffect(() => {
        if (!currentUser) {
            localStorage.setItem('citeplus_redirect', '/admin');
            route('/login')
        } else if (!isAdmin) {
            route('/')
        } else {
            // Hard redirect — nginx serves the React admin app at /dashboard/.
            window.location.href = '/dashboard/'
        }
    }, [currentUser, isAdmin])

    return <div style={{ padding: '40px', textAlign: 'center' }}>Redirecting to dashboard...</div>
}

export default Admin;
