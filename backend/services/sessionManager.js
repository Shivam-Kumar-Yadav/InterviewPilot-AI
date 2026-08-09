const sessions = new Map();

function createSession(sessionId, data) {
    sessions.set(sessionId, data);
}

function getSession(sessionId) {
    return sessions.get(sessionId);
}

function updateSession(sessionId, data) {
    sessions.set(sessionId, data);
}

function deleteSession(sessionId) {
    sessions.delete(sessionId);
}

module.exports = {
    createSession,
    getSession,
    updateSession,
    deleteSession
};