;
import { useContext, useEffect, useState } from "react";
import { TextField, Typography, Button, Stepper, Step, StepLabel, Chip } from "@material-ui/core";
import Autocomplete from '@material-ui/lab/Autocomplete';
import AddCircleIcon from '@material-ui/icons/AddCircle';
import { makeStyles } from "@material-ui/core/styles";
import style from '../../style.module.scss';
// import SelectOption from '../selectOption'
import { CreateDataContext } from '../../../context/CreateContextData';
import Checkbox from '@material-ui/core/Checkbox';





import CheckBoxOutlineBlankIcon from '@material-ui/icons/CheckBoxOutlineBlank';
import CheckBoxIcon from '@material-ui/icons/CheckBox';
import { DataBase } from '../../../../firebase';
const icon = <CheckBoxOutlineBlankIcon fontSize="small" />;
const checkedIcon = <CheckBoxIcon fontSize="small" />;
const useStyles = makeStyles((theme) => ({
    root: {
        width: 500,
        '& > * + *': {
            marginTop: theme.spacing(1),
        },
    },
    container: {
        display: 'flex',
        flexWrap: 'wrap',
    },

}));


const LinearStepper = () => {
    const classes = useStyles();
    const [activeStep, setActiveStep] = useState(0);
    const [skippedSteps, setSkippedSteps] = useState([]);
    const [numberOfItinerary, setNumberOfItinerary] = useState(1)
    const steps = getSteps();
    const [success, setSuccess] = useState(false);
    const [days, setDays] = useState([])
    const [isLoading, setLoading] = useState(false)
    const [sites, setSites] = useState()
    const [activities, setActivities] = useState()



    const [createDatas, setCreateData, doCreateItinerary] = useContext(CreateDataContext);

    useEffect(() => {
        getAllActivities().then(data => setActivities(data))
        getAllSites().then(data => setSites(data))
    }, [])




    const handleInputChange = (event) => {
        return setCreateData((prevData) => ({ ...prevData, [event.target.name]: event.target.value }))
    }

    const handleDaysInputs = (event, daysCount, options) => {
        /**
         * @type {HTMLInputElement}
         */
        const inputElt = event.target;
        if (inputElt.value == 0) {
            setDays((prevData) => {
                let day = prevData[daysCount] ? prevData[daysCount] : {};
                day[inputElt.name] = options;
                prevData[daysCount] = day;
                return { ...prevData };
            });
            setCreateData((prevData) => ({ ...prevData, days }));

        } else {

            setDays((prevData) => {
                let day = prevData[daysCount] ? prevData[daysCount] : {};
                day[inputElt.name] = inputElt.value;
                prevData[daysCount] = day;
                return { ...prevData };
            });
            setCreateData((prevData) => ({ ...prevData, days }));
        }



    }
    const handleSubmit = async (event) => {
        event.preventDefault();
        setLoading(true)
        try {
            await doCreateItinerary(createDatas);
            setSuccess(true)
            setCreateData('')
        } catch (error) {
            setSuccess(false);
        }
        setLoading(false)


    }

    function getSteps() {
        return [
            "Introduction",
            "Itineraries",
            // "Invite",
            "Publish",
        ];
    }





    function getStepContent(props) {
        switch (props.activeStep) {
            case 0:
                return (
                    <div class={style.stepHolder}>
                        <TextField
                            class="outlined-basic"
                            label="Enter itinerary title"
                            variant="outlined"
                            type="text"
                            name='title'
                            style={{ marginBottom: 20 }}
                            onChange={(evt) => handleInputChange(evt)}
                            value={props?.createDatas?.title}

                        />

                        <TextField
                            class="outlined-basic"
                            label="Enter description"
                            variant="outlined"
                            name="description"
                            multiline
                            rows={4}
                            style={{ marginBottom: 20 }}
                            onChange={(evt) => handleInputChange(evt)}
                            value={props?.createDatas?.description}

                        />
                        <TextField
                            class="outlined-basic"
                            label="Enter your price"
                            variant="outlined"
                            name='price'
                            style={{ marginBottom: 20 }}
                            onChange={(evt) => handleInputChange(evt)}
                            value={props?.createDatas?.price}
                        />
                        <TextField
                            id="datetime-local"
                            label="Launch Date"
                            variant="outlined"
                            type="datetime-local"
                            name='launchTime'
                            className={classes.textField}
                            style={{ marginBottom: 20 }}
                            InputLabelProps={{
                                shrink: true,
                            }}
                            onChange={(evt) => {
                                handleInputChange(evt)
                            }}
                        />
                        <TextField
                            class="outlined-basic"
                            label="Cover Image Link"
                            variant="outlined"
                            name='coverImage'
                            // placeholder="https://www.url.com/image.jpg"
                            style={{ marginBottom: 20 }}
                            onChange={(evt) => handleInputChange(evt)}
                            value={props?.createDatas?.coverImage}
                        />
                    </div>

                );

            case 1:
                return (
                    <>


                        {Array.from(Array(numberOfItinerary)).map((x, index) => {
                            const daysCount = index + 1
                            return (
                                // eslint-disable-next-line react/jsx-key
                                <>
                                    <form class={style.dayItineraryCard} key={`${daysCount}_Ref`}  >
                                        <h2>Day {daysCount}</h2>
                                        <TextField
                                            label="Enter itinerary title"
                                            variant="outlined"
                                            name={`day${daysCount}_title`}
                                            style={{ marginBottom: 20 }}
                                            onChange={(evt) => handleDaysInputs(evt, daysCount)}


                                        />

                                        <TextField
                                            label="Enter description"
                                            variant="outlined"
                                            name={`day${daysCount}_description`}
                                            multiline
                                            rows={3}
                                            style={{ marginBottom: 20 }}
                                            onChange={(evt) => handleDaysInputs(evt, daysCount)}
                                            placeholder='Enter description'

                                        />
                                        <Typography
                                            variant="body2"
                                            color="textSecondary"
                                            style={{ marginBottom: 20 }}
                                        >
                                            Activities
                                        </Typography>
                                        <Autocomplete
                                            multiple
                                            disableCloseOnSelect
                                            id="tags-filled1"
                                            options={activities?.map(data => {
                                                return data
                                            })
                                            }
                                            getOptionLabel={(option) => option.activityName}
                                            renderOption={(option, { selected }) => (
                                                <>
                                                    <Checkbox
                                                        icon={icon}
                                                        checkedIcon={checkedIcon}
                                                        style={{ marginRight: 8 }}
                                                        checked={selected}

                                                    />
                                                    {option.activityName}
                                                </>
                                            )}
                                            onChange={async (event, options) => {
                                                event.target.name = `day${daysCount}_activities`
                                                event.target.value = options;
                                                handleDaysInputs(event, daysCount, options)

                                            }}
                                            renderInput={(params) => (
                                                <TextField {...params} variant="outlined" label="Activities" placeholder="" />
                                            )}
                                            style={{ marginBottom: 20 }}

                                        />

                                        <Autocomplete
                                            multiple
                                            id="tags-filled2"
                                            options={
                                                sites?.map(data => {
                                                    return `${data.siteName}`
                                                })
                                            }
                                            defaultValue={[]}
                                            name="site"
                                            freeSolo
                                            style={{ marginBottom: 20 }}
                                            renderTags={(value, getTagProps) =>
                                                value.map((option, index) => (<Chip
                                                    variant="outlined"
                                                    label={option}
                                                    key={index} {...getTagProps({ index })}

                                                />
                                                ))
                                            }

                                            onChange={(evt, options) => {
                                                evt.target.name = `day${daysCount}_site`
                                                evt.target.value = options;
                                                handleDaysInputs(evt, daysCount, options)
                                            }}

                                            renderInput={(params) => (
                                                <TextField {...params} variant="outlined" placeholder="Site Location" />
                                            )}
                                        />
                                    </form>
                                </>
                            )
                        })
                        }
                        <div class={style.addItineraryButton} onClick={() => {
                            setNumberOfItinerary(numberOfItinerary + 1)
                        }}> <AddCircleIcon /> <span>Add a new Itinerary</span></div>
                    </>
                );
            // case 2:
            //     return (
            //         <>
            //             <div>
            //                 <h1> Invite People</h1>
            //             </div>
            //         </>
            //     );
            case 3:
                return (
                    <>
                        <div>
                            <h1> Publish</h1>
                        </div>
                    </>
                );
            default:
                return "Publish Now";
        }
    }






    const isStepOptional = (step) => {
        return step === 0 || step === 1 || step === 2 || step === 3;
    };

    const isStepSkipped = (step) => {
        return skippedSteps.includes(step);
    };

    const handleNext = () => {
        setActiveStep(activeStep + 1);
        setSkippedSteps(skippedSteps.filter((skipItem) => skipItem !== activeStep));
        // console.log(createDatas);
    };

    const handleBack = () => {
        setActiveStep(activeStep - 1);
    };




    return (
        <div>
            <Stepper alternativeLabel activeStep={activeStep}>
                {steps.map((step, index) => {
                    const labelProps = {};
                    const stepProps = {};
                    if (isStepOptional(index)) {
                        labelProps.optional = (
                            <Typography
                                variant="caption"
                                align="center"
                                style={{ display: "block" }}
                            >
                                required
                            </Typography>
                        );
                    }
                    if (isStepSkipped(index)) {
                        stepProps.completed = false;
                    }
                    return (
                        <Step {...stepProps} key={index}>
                            <StepLabel {...labelProps}>{step}</StepLabel>
                        </Step>
                    );
                })}
            </Stepper>

            {activeStep === steps.length ? (
                <Typography variant="h3" align="center">
                    Thank You
                </Typography>
            ) : (
                <>
                    <form onSubmit={handleSubmit}>{getStepContent({ activeStep, handleInputChange, createDatas })}</form>
                    {/* <form onSubmit={handleSubmit}>{getStepContent({ activeStep, handleChange, createDatas })}</form> */}
                    <div class={style.buttonContainer}>

                        <Button
                            className={classes.button}
                            disabled={activeStep === 0}
                            onClick={handleBack}
                        >
                            back
                        </Button>

                        {success ? "Data Sent successfully" : <Button
                            className={classes.button}
                            variant="contained"
                            color="primary"
                            onClick={activeStep === steps.length - 1 ? (handleSubmit) : (handleNext)}
                        >
                            {(activeStep === steps.length - 1) ? (isLoading ? "Loading..." : "Publish") : ("Next")}
                        </Button>
                        }
                    </div>

                </>
            )}
        </div>
    );
};
const getAllActivities = async () => {
    const activityRef = DataBase.collection('activities')
    const activitySnap = await activityRef.get()
    if (activitySnap.empty) {
        console.log("no such document")
        return
    }
    return await activitySnap.docs.map(doc => doc.data())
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

export default LinearStepper;