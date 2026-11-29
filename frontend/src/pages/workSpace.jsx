import React from "react";
import Quiz from '../components/creationTypes/quiz.jsx';
import Survey from '../components/creationTypes/survey.jsx';
import Ai from '../components/creationTypes/ai.jsx';

const WorkSpace = () => {
    const queryParams = new URLSearchParams(window.location.search);
    const type = queryParams.get("type");

    let ComponentToRender;

    if(type === "Quiz"){
        ComponentToRender = Quiz;
    } else if(type === "Survey"){
        ComponentToRender = Survey;
    } else {
        ComponentToRender = Ai;
    }

    return (
        <div className='h-[100vh] w-[100vw] pt-16 bg-background text-xl text-foreground transition-colors duration-280 flex items-center justify-center overflow-y-auto box-border'>
            <ComponentToRender />
        </div>
    );
};

export default WorkSpace;
