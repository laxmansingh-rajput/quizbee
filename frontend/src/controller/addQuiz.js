import axios from "axios";

export const addQuiz = async (token, { title, quizData, password, startDate, startTime, endDate, endTime, type, duration }) => {
    try {
        const startEvent = new Date(startDate + " " + startTime + " UTC");
        const endEvent = new Date(endDate + " " + endTime + " UTC");
        const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://127.0.0.1:8000/';
        const payload = {
            quiz_title: title,
            questions: quizData,
            start: startEvent.toISOString(),
            end: endEvent.toISOString(),
            password: parseInt(password, 10),
            quiz_type: type || 'Normal',
            quiz_duration: parseInt(duration, 10)
        };
        const response = await axios.post(
            `${backendUrl}add_quiz`,
            payload,
            {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );
        return response.data;
    } catch (error) {
        console.error("Error in addQuiz:", error);
        return error.response?.data || { success: false, message: error.message };
    }
};

export const saveQuiz = async (token, { title, quizData }) => {
    try {
        const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://127.0.0.1:8000/';
        const response = await axios.post(
            `${backendUrl}add_quiz`,
            {
                quiz_title: title,
                questions: quizData,
                quiz_type: 'Saved'
            },
            {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );
        return response.data;
    } catch (error) {
        console.error("Error in saveQuiz:", error);
        return error.response?.data || { success: false, message: error.message };
    }
};

export const hostSavedQuiz = async (token, { quizId, title, password, startDate, startTime, endDate, endTime, duration }) => {
    try {
        const startEvent = new Date(startDate + " " + startTime + " UTC");
        const endEvent = new Date(endDate + " " + endTime + " UTC");
        const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://127.0.0.1:8000/';
        const payload = {
            quiz_id: parseInt(quizId, 10),
            title: title,
            start: startEvent.toISOString(),
            end: endEvent.toISOString(),
            password: parseInt(password, 10),
            quiz_duration: parseInt(duration, 10)
        };
        const response = await axios.post(
            `${backendUrl}host_saved_quiz`,
            payload,
            {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );
        return response.data;
    } catch (error) {
        console.error("Error in hostSavedQuiz:", error);
        return error.response?.data || { success: false, message: error.message };
    }
};
