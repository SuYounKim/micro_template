export const CHANGE_AGE='CHANGE_AGE';
//more detail here:https://redux.js.org/tutorials/essentials/part-1-overview-concepts#actions
export function changeAge(age:Number){
    return {type:CHANGE_AGE,age}
}