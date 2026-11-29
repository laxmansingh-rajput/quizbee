import { useState, useEffect } from "react";
import axios from "axios";

export const useDelete = (setQuizzes, getToken) => {
    const [userDeleteResponse, setUserDeleteResponse] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [quizToDeleteId, setQuizToDeleteId] = useState(null);
    const [quizToDeleteTitle, setQuizToDeleteTitle] = useState('');
    const [isDeleting, setIsDeleting] = useState(false);

    useEffect(() => {
        const executeDelete = async () => {
            // Only execute if user confirmed and we have a valid quizToDeleteId
            if (userDeleteResponse && quizToDeleteId) {
                setIsDeleting(true);
                try {
                    const token = await getToken();
                    const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://127.0.0.1:8000/';
                    const response = await axios.delete(
                        `${backendUrl}delete_creation?quiz_id=${quizToDeleteId}`,
                        {
                            headers: {
                                Authorization: `Bearer ${token}`
                            }
                        }
                    );
                    
                    if (response.data && response.data.success) {
                        // Immediately update local state to remove the deleted quiz
                        setQuizzes((prev) => prev.filter((q) => String(q.id) !== String(quizToDeleteId)));
                    }
                } catch (error) {
                    console.error("Failed to delete quiz:", error.response?.data?.message || error.message);
                } finally {
                    setIsDeleting(false);
                    setIsDeleteModalOpen(false);
                    setUserDeleteResponse(false);
                    setQuizToDeleteId(null);
                    setQuizToDeleteTitle('');
                }
            }
        };

        executeDelete();
    }, [userDeleteResponse]);

    return {
        userDeleteResponse,
        setUserDeleteResponse,
        isDeleteModalOpen,
        setIsDeleteModalOpen,
        quizToDeleteId,
        setQuizToDeleteId,
        quizToDeleteTitle,
        setQuizToDeleteTitle,
        isDeleting
    };
};
