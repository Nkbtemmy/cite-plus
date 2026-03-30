
import { useContext } from 'preact/hooks';
import { CreateDataContext } from '../../../context/CreateContextData';
import style from './style.module.scss'

const ItineraryCreateCard = () => {

    const [createDatas] = useContext(CreateDataContext);


    return (
        <>
            <div class={style.cardHolder}>
                <div class={style.cardHeader}>
                    {/*  */}
                </div>
                <div class={style.cardContent}>
                    <div>
                        <h5>Title:</h5>
                    </div>
                    <h3 class={style.title}>
                        {createDatas.title}
                    </h3>
                    <div>
                        <h5>Description:</h5>
                    </div>
                    <p class={style.description}>
                        {/*  */}
                        {createDatas.description}
                    </p>
                    <div>
                        <h5>Price</h5>
                    </div>
                    <p class={style.price}>
                        {createDatas.price}
                    </p>
                    <div>
                        <h5>Site Name</h5>
                    </div>
                    <p>{createDatas.siteName}</p>
                    <div>
                        <h5>Location</h5>
                    </div>
                    <small>{createDatas.location?.description}</small>
                    <div>
                        <h5>Activities</h5>
                    </div>
                    <ul>
                        {createDatas.activities ? (createDatas?.activities[0]?.map((activity) => {
                            return <li key={activity.id}>{activity.title}</li>
                        })) : ""}
                    </ul>
                </div>
            </div>
        </>
    )
}
export default ItineraryCreateCard;