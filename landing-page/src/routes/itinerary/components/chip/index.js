;
import { makeStyles } from '@material-ui/core/styles';
import Chip from '@material-ui/core/Chip';
import Paper from '@material-ui/core/Paper';
import TagFacesIcon from '@material-ui/icons/TagFaces';
import { useState } from 'preact/hooks'

const useStyles = makeStyles((theme) => ({
    root: {
        display: 'flex',
        justifyContent: 'center',
        flexWrap: 'no-wrap',
        listStyle: 'none',
        padding: theme.spacing(0.5),
        margin: 0,
    },
    chip: {
        margin: theme.spacing(0.5),
    },
}));

export default function ChipsArray() {
    const classes = useStyles();
    const [chipData, setChipData] = useState([
        { key: 0, label: 'Kigali' },
        { key: 1, label: 'Northern ' },
        { key: 2, label: 'Southern' },
        { key: 3, label: 'Eastern' },
        { key: 4, label: 'Western' },
    ]);
    const [clickChip, setClickChip] = useState(false)

    const handleDelete = (chipToDelete) => () => {
        setChipData((chips) => chips.filter((chip) => chip.key !== chipToDelete.key));
    };

    const handleClick = (props) => {
        console.info('You clicked the Chip.', props.label);
        setClickChip(true)

    };

    return (
        <Paper component="ul" className={classes.root}>
            {chipData.map((data) => {
                {/* let icon; */ }

                if (data.label === 'Kigali') {
                    {/* icon = <TagFacesIcon />; */ }
                }

                return (
                    <li key={data.key}>
                        <Chip
                            // icon={icon}
                            label={data.label}
                            variant="outlined"
                            // color={clickChip ? "primary" : ""}
                            clickable
                            // onDelete={data.label === 'React' ? undefined : handleDelete(data)}
                            className={classes.chip}
                            onClick={() => handleClick(data)}
                        />
                    </li>
                );
            })}
        </Paper>
    );
}