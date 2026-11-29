import React from 'react';
import Icons from './icons';
import {
  SingleChoiceIcon,
  MultipleChoiceIcon,
  ViewIcon,
  DeleteIcon,
  ShareIcon,
  SaveIcon,
} from '../../../components/icons/workspace';

const toolBar = ({ questionList, setQuestionList, type, qno, settype, setqno, setLeft }) => {
  const handelAddSingle = () => {
    const updatedList = [...questionList];
    updatedList.push({ question: '', option: ['', '', ''], correct_option: [], question_type: 'Single' });
    settype(true);
    setQuestionList(updatedList);
    setqno(questionList.length + 1);
    setLeft('questionbar');
  };

  const handelAddMultipe = () => {
    const updatedList = [...questionList];
    updatedList.push({ question: '', option: ['', '', ''], correct_option: [], question_type: 'Multiple' });
    settype(false);
    setQuestionList(updatedList);
    setqno(questionList.length + 1);
    setLeft('questionbar');
  };

  const handelDelete = () => {
    if (qno > 1) {
      const updatedList = [...questionList];
      updatedList.pop();
      setQuestionList(updatedList);
      setqno(qno - 1);
    } else if (qno == 1 && questionList.length == 1) {
      setQuestionList([{ question: '', option: ['', '', ''], correct_option: [], question_type: 'Single' }]);
    } else {
      const updatedList = [...questionList];
      updatedList.slice(0, 1);
      setQuestionList(updatedList);
    }
  };

  return (
    <div className="h-full w-full text-foreground flex flex-row md:flex-col gap-3 md:gap-5 items-center justify-center md:justify-start overflow-x-auto md:overflow-x-visible py-2 md:py-0">
      <div className="font-bold underline hidden md:block">Tools</div>
      <Icons name="Add Single" icon={SingleChoiceIcon} onClick={handelAddSingle} />
      <Icons name="Add Multiple" icon={MultipleChoiceIcon} onClick={handelAddMultipe} />
      <Icons name="View" icon={ViewIcon} onClick={() => setLeft('view')} />
      <Icons name="Delete" icon={DeleteIcon} onClick={handelDelete} />
      <Icons name="Share" icon={ShareIcon} onClick={() => setLeft('share')} />
      <Icons name="Save" icon={SaveIcon} onClick={() => setLeft('save')} />
    </div>
  );
};

export default toolBar;
