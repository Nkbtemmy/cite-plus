import { createContext } from 'preact'
import { useState } from 'preact/hooks'
import { DataBase } from "../../../firebase"


const ItineraryContext = createContext();

function ItineraryProvider({ children }) {
    const [itineraries, setItineraries] = useState([])
    const [itinerary, setItinerary] = useState([])
    const [isLoading, setIsLoading] = useState(false)

    async function doGetItinerary({ collection }) {
        const itineraryRef = DataBase?.collection({ collection }).doc('3cs2at4j2A1lz5VXZLSh')
        const docData = await itineraryRef.get()

        if (!docData.exists) {
            console.log('no such Document')
        } else {
            console.log('Document datas:', docData.data(), itinerary)
        }
        setItinerary(docData.data());
        // return setItineraries(itineraryRef.get().data());
    }


    async function getAllItineraries() {
        const postData = [];
        await DataBase.collection('itineraries').orderBy('title').onSnapshot(snapshot => {
            let changes = snapshot.docChanges();
            changes.forEach(change => {
                postData.push({ ...change.doc.data() })
                // console.log(change.doc.data())
            });
        })
        //     .get()
        //     .then((snapshot) => {
        //         snapshot.docs.forEach(doc => {
        //             postData.push({ ...doc.data() })

        //         });
        //     })

        setItineraries(postData);
    }

    // async function getAllItineraries() {
    //     const postData = [];
    //     await DataBase.collection('itineraries')
    //         .get()
    //         .then((snapshot) => {
    //             snapshot.docs.forEach(doc => {
    //                 postData.push({ ...doc.data() })

    //             });
    //         })

    //     setItineraries(postData);
    // }

    return (
        <ItineraryContext.Provider
            value={{
                doGetItinerary,
                itineraries,
                getAllItineraries,
                setItineraries,
                isLoading,
                setIsLoading
            }}>
            {children}
        </ItineraryContext.Provider>
    )

}
export { ItineraryContext, ItineraryProvider }
