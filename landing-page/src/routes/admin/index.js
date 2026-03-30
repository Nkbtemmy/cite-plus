
import { route } from 'preact-router'
import { useEffect } from 'preact/hooks'
import { useAuth } from '../context/AuthContext'

const Admin = () => {
    const { currentUser, isAdmin } = useAuth()

    useEffect(() => {
        if (!currentUser) {
            route('/login')
        } else if (!isAdmin) {
            route('/')
        } else {
            window.location.href = '/dashboard'
        }
    }, [currentUser, isAdmin])

    return <div style={{ padding: '40px', textAlign: 'center' }}>Redirecting to dashboard...</div>
}

export default Admin;
