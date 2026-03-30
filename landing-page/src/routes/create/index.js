
import LinearStepper from "./components/linearStepper";
import style from './style.module.scss';
import { CssBaseline, Container, Paper, Box } from "@material-ui/core";
import { CreateDataProvider } from '../context/CreateContextData';
// import ItineraryCreateCard from './components/itinerayCard';

const CreateItinerary = () => {



    return (
        <CreateDataProvider>
            <div class={style.createItineraryPage}>
                <CssBaseline />
                <Container component={Box} p={4}>
                    <Paper component={Box} p={3}>
                        <LinearStepper />
                    </Paper>
                </Container>
                {/* <ItineraryCreateCard /> */}

            </div>
        </CreateDataProvider>
    );
}
export default CreateItinerary;