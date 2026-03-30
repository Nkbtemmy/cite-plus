
import Checkbox from '@material-ui/core/Checkbox';
import TextField from '@material-ui/core/TextField';
import Autocomplete from '@material-ui/lab/Autocomplete';
import CheckBoxOutlineBlankIcon from '@material-ui/icons/CheckBoxOutlineBlank';
import CheckBoxIcon from '@material-ui/icons/CheckBox';
import { useContext } from 'preact/hooks';
import { CreateDataContext } from '../../../context/CreateContextData';


const icon = <CheckBoxOutlineBlankIcon fontSize="small" />;
const checkedIcon = <CheckBoxIcon fontSize="small" />;

export default function CheckboxesTags() {

    const [createDatas, setCreateData] = useContext(CreateDataContext);
    return (
        <Autocomplete
            multiple
            id="checkboxes-tags-demo"
            options={activities}
            disableCloseOnSelect
            getOptionLabel={(option) => option.title}
            renderOption={(option, { selected }) => (
                <>
                    <Checkbox
                        icon={icon}
                        key={option.id}
                        checkedIcon={checkedIcon}
                        style={{ marginRight: 8 }}
                        checked={selected}

                    />
                    {option.title}
                </>
            )}

            onChange={(event, newValue) => {
                setCreateData((prevData) => ({ ...prevData, activities: [newValue] }))
            }}
            style={{ marginBottom: 20 }}
            renderInput={(params) => (
                <TextField {...params} variant="outlined" label="Activities" placeholder="" />
            )}

        />
    );
}

// Top 100 films as rated by IMDb users. http://www.imdb.com/chart/top
const activities = [
    { title: 'Activity 1', id: 194 },
    { title: 'Activity 2', id: 19 },
    { title: 'Activity 3', id: 199 },
    { title: 'Activity 4', id: 94 },

];