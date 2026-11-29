import React from 'react';
import Layout from '../components/Layout';
import SectionHeader from '../components/SectionHeader';
import FaqAccordion from '../components/FaqAccordion';
import { useAppearance } from '../context/AppearanceContext';

const FAQ_ITEMS = [
  {
    question: 'How do I create a quiz?',
    answer:
      'Go to Create in the sidebar and choose Create Quiz. You can add questions manually in the workspace, set answer options, and save or share your quiz when you are done.',
  },
  {
    question: 'How do I join a quiz?',
    answer:
      'Open the Join page from the sidebar, enter the quiz code provided by your host, and click Search Quiz to find and join the session.',
  },
  {
    question: 'How does AI quiz generation work?',
    answer:
      'From the Create page, select Generate with AI. Enter a topic or text prompt and the AI will build quiz questions for you automatically, which you can review and edit before hosting.',
  },
  {
    question: 'What is Practice mode?',
    answer:
      'Practice mode lets you study at your own pace with personalized quiz sessions. It helps you improve based on your performance without the pressure of live competition.',
  },
  {
    question: 'What is Compete mode?',
    answer:
      'Compete mode is designed for live competitive quiz sessions where you can challenge others, answer under timed conditions, and compare your score on a leaderboard.',
  },
  {
    question: 'Can I edit a quiz after creating it?',
    answer:
      'Yes. Saved quizzes appear under My Creation. You can open a saved quiz, edit questions and options in the workspace, and update it before hosting or sharing again.',
  },
  {
    question: 'How are quiz results calculated?',
    answer:
      'Results are based on the number of correct answers you submit during a quiz session. Your score is calculated instantly and displayed alongside other participants when the quiz ends.',
  },
];

const Faq = () => {
  const { show } = useAppearance();

  return (
    <Layout curr="faq" flexCenter={false} ptClass="pt-20">
      <div
        className={
          'w-full max-w-3xl mx-auto px-5 pb-12 ' + (show !== 'show' ? 'max-[900px]:w-full' : '')
        }
      >
        <SectionHeader
          title="Frequently Asked Questions"
          description="Find quick answers to common questions about creating, joining, practicing, and competing in quizzes."
          className="mt-5 md:mt-8"
        />

        <div className="mt-8 md:mt-10">
          <FaqAccordion items={FAQ_ITEMS} />
        </div>
      </div>
    </Layout>
  );
};

export default Faq;
