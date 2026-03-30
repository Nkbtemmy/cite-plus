import { createStore, action } from 'easy-peasy';
const model = createStore({
    userInfo: [],

    todos: [
        {
            id: 1,
            title: `Rene let's do it`
        },
        {
            id: 2,
            title: `Wowow it is working`
        },
        {
            id: 3,
            title: `Wowow it is working`
        },
        {
            id: 4,
            title: `Wowow it is working`
        }
    ],
    // Actions

    toggle: action((state, id) => {
        state.todos.map(todo => {
            if (todo.id === id) {
                todo.completed = !todo.completed;
            }
        })
    }),
    setUserinfo: action((state, payload) => {
        return state.userInfo.push(`user: ${payload}`);
    }),
    addTodo: action((state, payload) => {
        state.todos.push({ text: payload, done: false });
    }),

});
export default model;