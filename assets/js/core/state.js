export const state = {
    currentUser: null,
    lovedOnes: [],
    currentLovedOneId: null,
    maxLovedOnes: 0
};

export function setState(key, value) {
    state[key] = value;
}

export function clearState() {
    state.currentUser = null;
    state.lovedOnes = [];
    state.currentLovedOneId = null;
}
