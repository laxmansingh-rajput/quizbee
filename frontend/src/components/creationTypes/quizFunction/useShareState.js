import { useState } from 'react';
import { useNavigate } from 'react-router';
import { useAuth } from "@clerk/react";
import { addQuiz, hostSavedQuiz } from '../../../controller/addQuiz';

const useShareState = (quizData = [], quizId = null) => {
    // Controlled states for form fields
    const [title, setTitle] = useState('');
    const [password, setPassword] = useState('');
    const [duration, setDuration] = useState('');
    const { getToken } = useAuth();
    const navigate = useNavigate();
    const [apiError, setApiError] = useState('');

    // Controlled states for scheduling fields
    const [startDate, setStartDate] = useState('');
    const [startTime, setStartTime] = useState('');

    const [endDate, setEndDate] = useState('');
    const [endTime, setEndTime] = useState('');

    // State for validation errors
    const [errors, setErrors] = useState({});

    // State for success feedback
    const [isSuccess, setIsSuccess] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    // Limit and clean password/PIN inputs (allow only numbers, up to 6 digits)
    const handlePasswordChange = (e) => {
        const val = e.target.value;
        if (val === '' || (/^\d+$/.test(val) && val.length <= 6)) {
            setPassword(val);
            if (val.length === 6) {
                setErrors((prev) => ({ ...prev, password: '' }));
            }
            setApiError('');
        }
    };

    // Limit and clean duration input (allow only numbers)
    const handleDurationChange = (e) => {
        const val = e.target.value;
        if (val === '' || /^\d+$/.test(val)) {
            setDuration(val);
            if (val !== '') {
                setErrors((prev) => ({ ...prev, duration: '' }));
            }
            setApiError('');
        }
    };

    // Automatically set Start Date & Start Time to current local values
    const handleStartNow = () => {
        const now = new Date();

        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, '0');
        const day = String(now.getDate()).padStart(2, '0');
        const dateStr = `${year}-${month}-${day}`;

        const hours = String(now.getHours()).padStart(2, '0');
        const minutes = String(now.getMinutes()).padStart(2, '0');
        const timeStr = `${hours}:${minutes}`;

        setStartDate(dateStr);
        setStartTime(timeStr);

        // Default end date to 24 hours later
        const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);
        const tYear = tomorrow.getFullYear();
        const tMonth = String(tomorrow.getMonth() + 1).padStart(2, '0');
        const tDay = String(tomorrow.getDate()).padStart(2, '0');
        setEndDate(`${tYear}-${tMonth}-${tDay}`);
        setEndTime(timeStr);

        setErrors((prev) => ({
            ...prev,
            startDate: '',
            endDate: ''
        }));
        setApiError('');
    };

    const validate = () => {
        const newErrors = {};

        // Title validation
        if (!title.trim()) {
            newErrors.title = 'Quiz Title is required.';
        }

        // Password/PIN validation
        if (!password) {
            newErrors.password = 'Quiz Password is required.';
        } else if (password.length !== 6) {
            newErrors.password = 'Password must be exactly 6 digits.';
        } else if (!/^\d{6}$/.test(password)) {
            newErrors.password = 'Password must contain only numeric digits.';
        }

        // Duration validation
        if (!duration) {
            newErrors.duration = 'Quiz Duration is required.';
        } else if (isNaN(duration) || parseInt(duration, 10) <= 0) {
            newErrors.duration = 'Duration must be a positive number of minutes.';
        }

        // Scheduling validation
        if (!startDate) {
            newErrors.startDate = 'Start Date is required.';
        }
        if (!startTime) {
            newErrors.startTime = 'Start Time is required.';
        }
        if (!endDate) {
            newErrors.endDate = 'End Date is required.';
        }
        if (!endTime) {
            newErrors.endTime = 'End Time is required.';
        }

        if (startDate && startTime && endDate && endTime) {
            const startObj = new Date(`${startDate}T${startTime}`);
            const endObj = new Date(`${endDate}T${endTime}`);

            if (endObj <= startObj) {
                newErrors.endDate = 'End date & time must be strictly after Start date & time.';
            }
        }

        return newErrors;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const validationErrors = validate();

        if (Object.keys(validationErrors).length > 0) {
            setErrors(validationErrors);
            setIsSuccess(false);
            setApiError('');
        } else {
            setErrors({});
            setApiError('');
            setIsLoading(true);
            try {
                const token = await getToken();

                let response_data;
                if (quizId) {
                    // Host saved quiz
                    response_data = await hostSavedQuiz(token, {
                        quizId,
                        title,
                        password,
                        startDate,
                        startTime,
                        endDate,
                        endTime,
                        duration: parseInt(duration, 10)
                    });
                } else {
                    // New quiz creation & sharing
                    response_data = await addQuiz(token, {
                        title,
                        quizData,
                        password,
                        startDate,
                        startTime,
                        endDate,
                        endTime,
                        type: 'Normal',
                        duration: parseInt(duration, 10)
                    });
                }

                if (response_data && response_data.success) {
                    setIsSuccess(true);
                    if (!quizId) {
                        navigate('/creation');
                    }
                } else {
                    const errorMsg = response_data?.detail || response_data?.message || (typeof response_data === 'string' ? response_data : JSON.stringify(response_data)) || 'An error occurred';
                    setApiError(errorMsg);
                    setIsSuccess(false);
                }
            } catch (err) {
                setApiError(err.message || 'Something went wrong');
                setIsSuccess(false);
            } finally {
                setIsLoading(false);
            }
        }
    };

    return {
        title, setTitle,
        password, setPassword,
        duration, setDuration,
        startDate, setStartDate,
        startTime, setStartTime,
        endDate, setEndDate,
        endTime, setEndTime,
        errors, setErrors,
        isSuccess, setIsSuccess,
        isLoading, setIsLoading,
        apiError, setApiError,
        handlePasswordChange,
        handleDurationChange,
        handleStartNow,
        handleSubmit
    };
};

export default useShareState;
