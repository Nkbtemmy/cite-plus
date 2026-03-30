
import { route } from 'preact-router'
import { useEffect, useState } from 'preact/hooks'
import { DataBase } from '../../firebase'
import { useAuth } from '../context/AuthContext'
// import LocationSearchInput from './locationSearch'
import style from './style.module.scss'


const getAllActivities = async () => {
    const activityRef = DataBase.collection('activities')
    const activitySnap = await activityRef.get()
    if (activitySnap.empty) {
        console.log("no such document")
        return
    }
    return await activitySnap.docs.map(doc => doc.data())
}

const getAllCategories = async () => {
    const categoryRef = DataBase.collection('categories')
    const categorySnap = await categoryRef.get()
    if (categorySnap.empty) {
        console.log("no such document")
        return
    }
    return await categorySnap.docs.map(doc => doc.data())
}

const getAllSites = async () => {
    const sitesRef = DataBase.collection('sites')
    const sitesSnap = await sitesRef.get()
    if (sitesSnap.empty) {
        console.log("no such document")
        return
    }
    return await sitesSnap.docs.map(doc => doc.data())
}

// const handleLocation = (props) => {
//     console.log("handle location is called", props || "no data")
// }

const Admin = () => {
    const { currentUser } = useAuth()
    const [activity, setActivity] = useState()
    const [category, setCategory] = useState()
    const [site, setSite] = useState()
    const [sites, setSites] = useState()
    const [categories, setCategories] = useState()
    const [activities, setActivities] = useState()
    const [isLoading, setIsLoading] = useState(false);


    const handleSaveActivity = async (event) => {
        event.preventDefault()
        await DataBase.collection('activities').doc().set({
            activityName: activity.activityName,
            activityDescription: activity.activityDescription

        })
        setActivity('')
        console.log("task done")
        setIsLoading(true)
        getAllActivities().then(data => setActivities(data))
        getAllCategories().then(data => setCategories(data))
        getAllSites().then(data => setSites(data))
        setIsLoading(false)

    }
    const handleSaveCategory = async (event) => {
        event.preventDefault()
        await DataBase.collection('categories').doc().set({
            categoryName: category.categoryName,
            categoryDescription: category.categoryDescription
        })
        setCategory('')
        console.log("task done")
        setIsLoading(true)
        getAllActivities().then(data => setActivities(data))
        getAllCategories().then(data => setCategories(data))
        getAllSites().then(data => setSites(data))
        setIsLoading(false)

    }
    const handleSaveSite = async (event) => {
        event.preventDefault()
        await DataBase.collection('sites').doc().set({
            siteName: site.siteName,
            siteDescription: site.siteDescription,
            siteLocation: site.siteLocation || "",
            coverImg: site.coverImg
        })
        setSite('')
        console.log("task done")
        setIsLoading(true)
        getAllActivities().then(data => setActivities(data))
        getAllCategories().then(data => setCategories(data))
        getAllSites().then(data => setSites(data))
        setIsLoading(false)


    }
    useEffect(() => {
        if (!currentUser) route('/')
        return

    }, [])

    useEffect(() => {
        setIsLoading(true)
        getAllActivities().then(data => setActivities(data))
        getAllCategories().then(data => setCategories(data))
        getAllSites().then(data => setSites(data))
        setIsLoading(false)
    }, [])



    return (
        <>
            <div className={style.adminPage}>

                {
                    !currentUser ? "Redirecting...." :
                        (
                            <>
                                <div class={style.adminHeader}>
                                    <div class={style.activityDashboard}>
                                        <h2> {activities?.length}</h2>
                                        <div>
                                            <p>
                                                Activities
                                            </p>
                                        </div>

                                    </div>
                                    <div class={style.categoryDashboard}>
                                        <h2>{categories?.length}</h2>
                                        <div>
                                            <p>
                                                Categories
                                            </p>
                                        </div>
                                    </div>
                                    <div class={style.sitesDashboard}>
                                        <h2>{sites?.length}</h2>
                                        <div>
                                            <p>
                                                Sites
                                            </p>
                                        </div>
                                    </div>
                                </div>
                                <div class={style.allFormsContainer}>
                                    <div class={style.container}>
                                        <div class={style.formContainer}>
                                            <form onSubmit={handleSaveActivity}>
                                                <h3>Create an Activity</h3>
                                                <label for="activityName">Activity Name:</label>
                                                <input id="activityName" type="text" placeholder="Add new Activity" value={activity?.activityName || ""} onChange={(event) => setActivity((prev) => ({ ...prev, activityName: event.target.value }))} />
                                                <label for="activityDescription">Activity Description:</label>
                                                <textarea id="activityDescription" type="text" placeholder="Add Description" value={activity?.activityDescription || ""} row={6} onChange={(event) => setActivity((prev) => ({ ...prev, activityDescription: event.target.value }))} />
                                                <button onSubmit={handleSaveActivity}>{isLoading ? "Saving...." : "Save"}</button>
                                            </form>
                                        </div>
                                        <div class={style.activitiesList}>
                                            <h5>Activities list</h5>

                                            {activities ? activities.map((data) => {
                                                return (
                                                    <span key={data.activityName}>
                                                        <div>{data.activityName}</div>
                                                        <small>{data.activityDescription}</small>
                                                    </span>
                                                )
                                            }) : "No data..."}
                                        </div>
                                    </div>
                                    {/* Create Categories */}
                                    <div class={style.container}>
                                        <div class={style.formContainer}>
                                            <form onSubmit={handleSaveCategory}>
                                                <h3>Create an category</h3>
                                                <label for="categoryName">Category Name:</label>
                                                <input id="categoryName" type="text" placeholder="Add new category" value={category?.categoryName || ""} onChange={(event) => setCategory((prev) => ({ ...prev, categoryName: event.target.value }))} />
                                                <label for="categoryDescription">Category Description:</label>
                                                <textarea id="categoryDescription" type="text" placeholder="Add Description" value={category?.categoryDescription || ""} row="6" onChange={(event) => setCategory((prev) => ({ ...prev, categoryDescription: event.target.value }))} />
                                                <button onSubmit={handleSaveCategory}>{isLoading ? "Saving...." : "Save"}</button>
                                            </form>
                                        </div>
                                        <div class={style.categoriesList}>
                                            <h5>Categories List</h5>
                                            {categories ? categories.map((data) => {
                                                return (
                                                    <span key={data.categoryName}>
                                                        <div>{data.categoryName}</div>
                                                        <small>{data.categoryDescription}</small>
                                                    </span>
                                                )
                                            }
                                            ) : "No data..."}
                                        </div>
                                    </div>

                                    {/* Create site container */}

                                    <div class={style.container}>

                                        <div class={style.formContainer}>

                                            <form onSubmit={handleSaveSite}>
                                                <h3>Create an site</h3>
                                                <label for="siteName">Site Name:</label>
                                                <input id="siteName" type="text" placeholder="Add new site name" value={site?.siteName || ""} onChange={(event) => setSite((prev) => ({ ...prev, siteName: event.target.value }))} />
                                                <label for="siteDescription">Site Description:</label>
                                                <textarea id="categoryDescription" type="text" placeholder="Add site Description" value={site?.siteDescription || ""} row="6" onChange={(event) => setSite((prev) => ({ ...prev, siteDescription: event.target.value }))} />
                                                <label for="location">Site Location:</label>
                                                {/* <LocationSearchInput handleLocation={() => handleLocation()} /> */}
                                                <label for="CoverImg">Cover Image URL:</label>
                                                <input id="CoverImg" type="text" placeholder="http://www.coverImageURL.com" value={site?.coverImg || ""} onChange={(event) => setSite((prev) => ({ ...prev, coverImg: event.target.value }))} />

                                                <button onSubmit={handleSaveSite}>{isLoading ? "Saving...." : "Save"}</button>
                                            </form>
                                        </div>
                                        <div class={style.sitesList}>
                                            <h5>Sites List</h5>
                                            {sites ? sites.map((data) => {
                                                return (
                                                    <span key={data.siteName}>
                                                        <img src={`${data.coverImg}` || ""} alt="coverImg" style={{ width: 80, height: 'auto' }} />
                                                        <div>
                                                            <p>

                                                                {data.siteName}
                                                            </p>
                                                            <small>{data.siteDescription || "no infos"}</small>
                                                        </div>

                                                    </span>
                                                )
                                            }
                                            ) : "No data..."}



                                        </div>
                                    </div>

                                </div>

                            </>

                        )
                }
            </div>
        </>

    )
}
export default Admin;