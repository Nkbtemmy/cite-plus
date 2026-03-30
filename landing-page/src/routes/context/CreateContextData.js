import { createContext } from 'preact'
import { useState } from 'preact/hooks'
import { DataBase } from "../../firebase"
import { useAuth } from './AuthContext'
const CreateDataContext = createContext();
function CreateDataProvider(props) {
    const [createDatas, setCreateData] = useState({})
    const { currentUser } = useAuth();
    async function doCreateItinerary(data) {
        return await DataBase
            .collection('itineraries')
            .doc()
            .set({
                ...data,
                creatorUid: currentUser.uid,
                creatorName: currentUser.displayName,
                creatorProfileUrl: currentUser.photoURL,
                likes: 0,
                isPublic: true,
                createdAt: new Date(),
            })
            .catch((error) => console.error("Error: ", error));
    }
    return (
        <CreateDataContext.Provider value={[createDatas, setCreateData, doCreateItinerary]}>
            {props.children}
        </CreateDataContext.Provider>
    )

}
export { CreateDataContext, CreateDataProvider }
