import { createContext } from 'preact'
import { useState } from 'preact/hooks'
import { itineraryAPI } from '../../api'
import { useAuth } from './AuthContext'

const CreateDataContext = createContext();

function CreateDataProvider(props) {
    const [createDatas, setCreateData] = useState({})
    const { currentUser } = useAuth();

    async function doCreateItinerary(data) {
        const payload = {
            ...data,
            creatorId: currentUser?.id,
        };
        const response = await itineraryAPI.create(payload);
        return response.data;
    }

    return (
        <CreateDataContext.Provider value={[createDatas, setCreateData, doCreateItinerary]}>
            {props.children}
        </CreateDataContext.Provider>
    )
}

export { CreateDataContext, CreateDataProvider }
